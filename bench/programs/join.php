<?php
while (($line = fgets(STDIN)) !== false) { [$base, $name] = array_map(fn($h) => hex2bin(substr($h, 1)), explode(' ', trim($line))); echo 'x', bin2hex($base . '/' . $name), "\n"; }
