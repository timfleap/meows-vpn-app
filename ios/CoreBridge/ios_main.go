//go:build cgo

// Точка входа ядра для iOS (c-archive). Заменяет core/main.go: те же правила, что на Android
// (pickConfig → addRouting → sanitizeGeo → buildTunConfig), плюс статистика и журнал через память, а не stdout.
// build-core.sh копирует сюда остальные файлы из core/.
package main

/*
#include <stdlib.h>
*/
import "C"

import (
	"bytes"
	"fmt"
	"os"
	"runtime/debug"
	"strings"
	"sync"
	"unsafe"

	xlog "github.com/xtls/xray-core/common/log"
	"github.com/xtls/xray-core/core"
	"github.com/xtls/xray-core/features/stats"
	_ "github.com/xtls/xray-core/main/distro/all"
)

var (
	mu       sync.Mutex
	instance *core.Instance
	sink     = &logSink{}
)

// logSink держит последние строки журнала ядра; приложение забирает их через XKLogs.
type logSink struct {
	sync.Mutex
	lines   []string
	traffic bool
}

func (s *logSink) Severity() xlog.Severity {
	if s.traffic {
		return xlog.Severity_Info
	}
	return xlog.Severity_Warning
}

func (s *logSink) Handle(msg xlog.Message) {
	if g, ok := msg.(*xlog.GeneralMessage); ok {
		if g.Severity > s.Severity() { // чем больше число, тем подробнее
			return
		}
		// из подробностей нужны только имена соединений и ответы DNS
		if g.Severity == xlog.Severity_Info {
			t := g.String()
			if !strings.Contains(t, "taking detour") && !strings.Contains(t, "got answer") {
				return
			}
			s.push(t)
			return
		}
	} else if !s.traffic {
		return
	}
	s.push(msg.String())
}

func (s *logSink) push(line string) {
	s.Lock()
	defer s.Unlock()
	if len(s.lines) >= 600 {
		s.lines = append([]string(nil), s.lines[200:]...)
	}
	s.lines = append(s.lines, line)
}

func (s *logSink) drain() string {
	s.Lock()
	defer s.Unlock()
	out := strings.Join(s.lines, "\n")
	s.lines = nil
	return out
}

func cstr(s string) *C.char { return C.CString(s) }

//export XKFree
func XKFree(p *C.char) { C.free(unsafe.Pointer(p)) }

//export XKVersion
func XKVersion() *C.char { return cstr(core.Version()) }

// buildIOSConfig — готовый конфиг Xray для туннеля (отдельно от запуска, чтобы проверять тестом).
func buildIOSConfig(body []byte, index int, assetDir, opts string) ([]byte, xkOpts, error) {
	o := parseOpts(opts)
	o.Lite = true // расширению iOS доступно около 50 МБ памяти
	obj, _, err := pickConfig(selectIndex(body, index))
	if err != nil {
		return nil, o, err
	}
	addRouting(obj, o)
	dropHeavyGeo(obj, true)
	sanitizeGeo(obj, assetDir)
	cfg, err := buildTunConfig(obj)
	if err != nil {
		return nil, o, err
	}
	if o.Traffic {
		cfg = withAccessLog(cfg)
	}
	return withStats(cfg), o, nil
}

// XKConfig возвращает итоговый конфиг или строку, начинающуюся с «ERR ». Для проверок.
//
//export XKConfig
func XKConfig(body *C.char, index C.int, assetDir, opts *C.char) *C.char {
	cfg, _, err := buildIOSConfig([]byte(C.GoString(body)), int(index), C.GoString(assetDir), C.GoString(opts))
	if err != nil {
		return cstr("ERR " + err.Error())
	}
	return cstr(string(cfg))
}

// XKStart запускает ядро; tunFd — дескриптор utun. Пустая строка — успех, иначе текст ошибки.
//
//export XKStart
func XKStart(body *C.char, index C.int, tunFd C.int, assetDir *C.char, opts *C.char) *C.char {
	mu.Lock()
	defer mu.Unlock()
	debug.SetGCPercent(10)
	debug.SetMemoryLimit(30 << 20)
	stopLocked()

	os.Setenv("xray.location.asset", C.GoString(assetDir))
	os.Setenv("xray.tun.fd", fmt.Sprint(int(tunFd)))
	cfg, o, err := buildIOSConfig([]byte(C.GoString(body)), int(index), C.GoString(assetDir), C.GoString(opts))
	if err != nil {
		return cstr(err.Error())
	}
	config, err := core.LoadConfig("json", bytes.NewReader(cfg))
	if err != nil {
		return cstr("ошибка конфига: " + err.Error())
	}
	inst, err := core.New(config)
	if err != nil {
		return cstr("ошибка запуска: " + err.Error())
	}
	if err := inst.Start(); err != nil {
		_ = inst.Close()
		return cstr("ошибка старта: " + err.Error())
	}
	instance = inst
	sink.traffic = o.Traffic
	xlog.RegisterHandler(sink) // после Start: ядро при запуске ставит свой обработчик
	debug.FreeOSMemory()
	return cstr("")
}

func stopLocked() {
	if instance != nil {
		_ = instance.Close()
		instance = nil
	}
}

// XKTunFd — дескриптор utun расширения или -1.
//
//export XKTunFd
func XKTunFd() C.int { return C.int(utunFd()) }

//export XKStop
func XKStop() {
	mu.Lock()
	defer mu.Unlock()
	stopLocked()
	debug.FreeOSMemory()
}

// XKLogs отдаёт накопленные строки журнала и очищает буфер.
//
//export XKLogs
func XKLogs() *C.char { return cstr(sink.drain()) }

// XKStats — «vpnUp vpnDown directUp directDown», накопленные байты (правила тегов те же, что в core/stats.go).
//
//export XKStats
func XKStats() *C.char {
	mu.Lock()
	defer mu.Unlock()
	var vUp, vDown, dUp, dDown int64
	if instance != nil {
		if sm, _ := instance.GetFeature(stats.ManagerType()).(interface {
			VisitCounters(func(string, stats.Counter) bool)
		}); sm != nil {
			sm.VisitCounters(func(name string, c stats.Counter) bool {
				p := strings.Split(name, ">>>")
				if len(p) != 4 || p[0] != "outbound" || p[2] != "traffic" {
					return true
				}
				tag, up, v := strings.ToLower(p[1]), p[3] == "uplink", c.Value()
				switch {
				case strings.Contains(tag, "dns") || strings.Contains(tag, "block") || strings.Contains(tag, "blackhole"):
				case strings.Contains(tag, "direct") || strings.Contains(tag, "freedom"):
					if up {
						dUp += v
					} else {
						dDown += v
					}
				default:
					if up {
						vUp += v
					} else {
						vDown += v
					}
				}
				return true
			})
		}
	}
	return cstr(fmt.Sprintf("%d %d %d %d", vUp, vDown, dUp, dDown))
}

// XKPing — задержка сервера через сам сервер (core/measure.go). Временный экземпляр ядра перехватывает
// журнал, поэтому после замера возвращаем свой обработчик.
//
//export XKPing
func XKPing(body *C.char, index C.int, url *C.char, timeoutMs C.int) C.int {
	ms := measureSub([]byte(C.GoString(body)), int(index), C.GoString(url), int(timeoutMs))
	mu.Lock()
	if instance != nil {
		xlog.RegisterHandler(sink)
	}
	mu.Unlock()
	return C.int(ms)
}

// XKCheck — можно ли собрать конфиг из тела подписки.
//
//export XKCheck
func XKCheck(body *C.char) *C.char {
	obj, _, err := pickConfig([]byte(C.GoString(body)))
	if err == nil {
		_, err = buildTunConfig(obj)
	}
	if err != nil {
		return cstr(err.Error())
	}
	return cstr("")
}

func main() {}
