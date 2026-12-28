STDIN.each_line do |line|
  base, name = line.split.map { |h| [h[1..]].pack('H*').force_encoding('UTF-8') }
  puts "x#{File.join(base, name).unpack1('H*')} x#{File.expand_path(name, base).unpack1('H*')}"
end
