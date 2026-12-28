import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.HexFormat;

public class Join {
  static String text(String h) { return new String(HexFormat.of().parseHex(h.substring(1)), StandardCharsets.UTF_8); }
  static String hex(String s) { return "x" + HexFormat.of().formatHex(s.getBytes(StandardCharsets.UTF_8)); }
  public static void main(String[] args) throws Exception {
    BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
    for (String l; (l = in.readLine()) != null; ) {
      String[] f = l.trim().split(" ");
      String base = text(f[0]), name = text(f[1]);
      System.out.println(hex(Path.of(base).resolve(name).toString()) + " " + hex(new File(base, name).getPath()));
    }
  }
}
