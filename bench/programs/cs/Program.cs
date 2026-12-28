using System.Text;

string Text(string h) => Encoding.UTF8.GetString(Convert.FromHexString(h[1..]));
string Hex(string s) => "x" + Convert.ToHexString(Encoding.UTF8.GetBytes(s)).ToLowerInvariant();
for (string? l; (l = Console.ReadLine()) != null;)
{
    var f = l.Trim().Split(' ').Select(Text).ToArray();
    Console.WriteLine($"{Hex(Path.Combine(f[0], f[1]))} {Hex(Path.Join(f[0], f[1]))}");
}
