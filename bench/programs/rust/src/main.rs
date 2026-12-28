use std::io::BufRead;
use std::path::Path;

fn text(h: &str) -> String {
    let bytes = (1..h.len()).step_by(2).map(|i| u8::from_str_radix(&h[i..i + 2], 16).unwrap()).collect();
    String::from_utf8(bytes).unwrap()
}

fn main() {
    for line in std::io::stdin().lock().lines() {
        let line = line.unwrap();
        let f: Vec<String> = line.split(' ').map(text).collect();
        let joined = Path::new(&f[0]).join(&f[1]);
        println!("x{}", joined.to_str().unwrap().bytes().map(|b| format!("{b:02x}")).collect::<String>());
    }
}
