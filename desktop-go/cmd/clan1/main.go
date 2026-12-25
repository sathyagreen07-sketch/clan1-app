package main

import (
	"fmt"
	"log"
	"net"
	"net/http"

	"github.com/clan1/desktop/internal/server"
	"github.com/clan1/desktop/internal/store"
	"github.com/clan1/desktop/internal/window"
)

func main() {
	st := store.NewStore()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Fatalf("listen failed: %v", err)
	}
	port := ln.Addr().(*net.TCPAddr).Port
	appURL := fmt.Sprintf("http://127.0.0.1:%d/", port)

	srv := &http.Server{Handler: server.NewMux(st)}
	go func() {
		if err := srv.Serve(ln); err != nil && err != http.ErrServerClosed {
			log.Printf("http server error: %v", err)
		}
	}()

	_ = window.LaunchDesktopWindow(appURL)
}
