package main

import (
	"bufio"
	"encoding/hex"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		f := strings.Fields(in.Text())
		base, _ := hex.DecodeString(f[0][1:])
		name, _ := hex.DecodeString(f[1][1:])
		fmt.Printf("x%x\n", filepath.Join(string(base), string(name)))
	}
}
