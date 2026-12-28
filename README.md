# WalksOut

[![tests](https://github.com/cagri-yalcin/walksout/actions/workflows/tests.yml/badge.svg)](https://github.com/cagri-yalcin/walksout/actions/workflows/tests.yml)

**You joined two paths. The first one is gone.**

Your program keeps its files in one folder and adds the name that somebody sent. If the name begins with a slash, half of the usual functions forget the folder. WalksOut shows what fourteen ways to join a folder and a name make of them, where the path leads, and which of the usual checks notice.

**[Try it in your browser](https://cagri-yalcin.github.io/walksout/)**. Nothing you type is sent anywhere.

![/srv/files and /etc/hostname: seven of fourteen ways leave the folder](docs/demo.png)

## Who leaves the folder

The folder is `/srv/files`.

| Way | `/etc/hostname` | `../a.txt` | `~/a.txt` |
|---|---|---|---|
| Python `os.path.join`, `Path(folder) / name` | **out** | **out** | in |
| Java `Path.resolve` | **out** | **out** | in |
| C# `Path.Combine` | **out** | **out** | in |
| Rust `Path::join` | **out** | **out** | in |
| Node.js `path.resolve` | **out** | **out** | in |
| Ruby `File.expand_path` | **out** | **out** | **out** |
| Node.js `path.join`, Go `filepath.Join`, Java `new File`, Ruby `File.join`, C# `Path.Join`, PHP `"$folder/$name"` | in | **out** | in |
| Werkzeug `safe_join` | refuses | refuses | in |

None of this is a bug. It is how these functions are meant: to join paths, not to keep somebody in.

## Which checks notice

They stand behind `os.path.join`, and `path` is what came out of it.

| Check | `/etc/hostname` | `../a.txt` | `../files-old/a.txt` | `report..pdf` |
|---|---|---|---|---|
| `".." not in name` | **gets through** | stopped | stopped | **stopped** |
| `path.startswith(folder)` | stopped | **gets through** | **gets through** | gets through |
| `normpath(path).startswith(folder)` | stopped | stopped | **gets through** | gets through |
| `normpath(path).startswith(folder + "/")` | stopped | stopped | stopped | gets through |

Bold is wrong. `report..pdf` is a harmless name and should get through. Only the last check is right with all four.

## When it matters

The name has to come from somebody else: a download link, an upload, a name inside an archive. Your program has to use it as it is. And the user your program runs as needs the right to read or write the other place.

What to do, best first:

1. **Do not use the name.** Give every file a number or a random name of your own, and keep the name that was sent in the database, only to show it.
2. **Clean the path, then look where it leads.** It has to begin with the folder and a slash.
3. **In Flask**, use `send_from_directory`, or `safe_join`, and look for `None`.
4. **If somebody else can put links into the folder**, ask the system where the path really leads: `os.path.realpath`, `fs.realpath`, `toRealPath`.
5. **Give the program few rights**, so that a mistake shows little.

## On the command line

You need Node.js 20 or newer. There is nothing else to install, and nothing is opened.

```console
$ npx github:cagri-yalcin/walksout /srv/files ../files-old/a.txt
  OUT         Python   os.path.join(folder, name)      "/srv/files/../files-old/a.txt", leads to "/srv/files-old/a.txt"
  …
  refuses     Python   safe_join(folder, name)

Checks behind os.path.join:
  is stopped           ".." not in name
  gets through  WRONG  path.startswith(folder)
  gets through  WRONG  normpath(path).startswith(folder)
  is stopped           normpath(path).startswith(folder + "/")
```

The exit code is 1 if somebody leaves the folder.

## How it is checked

`bench/engine.mjs` makes random folders and names, with dots, spaces, tildes and one to three slashes in a row. The real functions join them, and the tool has to make the same path, letter by letter. The four checks run in Python too.

In the last large run that was 500,000 pairs for each way, 7,000,000 paths, with no difference. The runs before it found that Ruby keeps all slashes at the front until `..` takes the first part away, and that Python keeps exactly two. Every push asks 2,800,000 new ones on GitHub, and Java 17 besides 21: if the name is nothing but slashes, `new File` leaves a slash at the end in 17 and none in 21. Both lead to the folder itself.

## Limits

- Linux only. Windows has drive letters and backslashes, and other rules.
- It reads text. Links in the folder are not followed, and nothing is looked up on a disk.
- The folder has to begin with a slash.
- Names with a zero byte in them are not in here. Names that are still encoded, such as `%2e%2e`, are taken as they stand: your web framework decodes them earlier.
- For Ruby, `~` is shown as `/home/app`. On your machine it is the home folder of the user that runs the program. `~bob` looks for a user bob.

## Before this

The manuals say all of it, each for its own function, for example [Python's](https://docs.python.org/3/library/os.path.html#os.path.join). OWASP explains [path traversal](https://owasp.org/www-community/attacks/Path_Traversal) in general. This one puts the functions next to each other and tests the checks too.

The fonts are Epilogue and Cascadia Code (OFL).

## Türkçe özet

Program dosyalarını bir klasörde tutuyor ve gelen dosya adını o klasöre ekliyor. Ad `/` ile başlıyorsa Python, Java, C#, Rust, Node.js ve Ruby'deki on dört yoldan yedisi klasörü tamamen atıyor: `/srv/files` ile `/etc/hostname` birleşince sonuç `/etc/hostname` oluyor. Ad `../` ile başlıyorsa Werkzeug'un `safe_join`'i dışında hepsi klasörden çıkıyor. WalksOut her yolun ürettiği adresi, bunun nereye vardığını ve sık yazılan dört kontrolden hangisinin fark ettiğini gösterir. Yalnızca `..` aramak `/etc/hostname` adını kaçırır; `startswith(klasör)` ise `/srv/files-old` klasörünü içeride sanır. Gerçek fonksiyonların 7.000.000 cevabıyla karşılaştırıldı, fark çıkmadı. Korunmak için en iyisi gelen adı hiç kullanmamak, dosyaya kendi numaranı vermektir. Yoksa adres önce temizlenmeli, sonra klasör ve sonundaki `/` ile başladığına bakılmalıdır. Yalnızca Linux kuralları ölçüldü, klasördeki bağlantılar (symlink) hesaba katılmaz.

## Licence

MIT. Developed with Claude (AI) by İbrahim Çağrı Yalçın.
