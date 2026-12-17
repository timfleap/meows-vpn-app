//go:build darwin

package main

import "golang.org/x/sys/unix"

// utunFd ищет дескриптор utun, который система открыла для расширения NetworkExtension
// (публичного API для него нет, так же поступают WireGuard и sing-box).
func utunFd() int {
	for fd := 0; fd < 1024; fd++ {
		sa, err := unix.Getpeername(fd)
		if err != nil {
			continue
		}
		ctl, ok := sa.(*unix.SockaddrCtl)
		if !ok {
			continue
		}
		info := &unix.CtlInfo{}
		copy(info.Name[:], "com.apple.net.utun_control")
		if unix.IoctlCtlInfo(fd, info) == nil && ctl.ID == info.Id {
			return fd
		}
	}
	return -1
}
