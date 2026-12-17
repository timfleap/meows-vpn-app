//go:build !darwin

package main

// Для проверочной сборки на Linux.
func utunFd() int { return -1 }
