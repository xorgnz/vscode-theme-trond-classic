using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

#nullable enable

namespace Example.Demo;

/// <summary>
/// XML documentation comment for the interface.
/// </summary>
/// <typeparam name="T">The element type.</typeparam>
public interface IRepository<T> where T : class
{
    Task<T?> GetAsync(int id);
    IEnumerable<T> All { get; }
}

public enum Level { Low = 1, Medium, High }

public record Person(string Name, int Age);

public struct Point
{
    public double X { get; init; }
    public double Y { get; init; }
}

[Serializable]
public abstract class Shape
{
    // A line comment
    public const int MaxSides = 100;
    private static readonly double Ratio = 3.14159;
    protected readonly string _name = "shape";
    public event EventHandler? Changed;

    public abstract double Area();

    protected virtual void OnChanged() => Changed?.Invoke(this, EventArgs.Empty);
}

public sealed class Circle : Shape, IDisposable
{
    private readonly double _radius;
    private bool _disposed;

    public Circle(double radius) => _radius = radius;

    public override double Area() => Math.PI * _radius * _radius;

    public void Dispose()
    {
        _disposed = true;
        GC.SuppressFinalize(this);
    }
}

public class Service : IRepository<Person>
{
    private readonly List<Person> _people = new();

    public IEnumerable<Person> All => _people;

    public async Task<Person?> GetAsync(int id)
    {
        await Task.Delay(100);
        return _people.ElementAtOrDefault(id);
    }

    public static void Main(string[] args)
    {
        int count = 0;
        long big = 1_000_000L;
        float f = 1.5f;
        decimal money = 12.50m;
        var hex = 0xFF;
        char c = '\n';
        string verbatim = @"C:\path\to\file";
        string interpolated = $"Count is {count:D3} and {money:C}";
        string raw = """
            Raw "string" literal
            """;

        var people = new List<Person> { new("Ann", 30), new("Bob", 25) };
        var names = from p in people
                    where p.Age > 20
                    orderby p.Name descending
                    select p.Name;
        var adults = people.Where(p => p.Age >= 18).Select(p => p.Name).ToList();

        foreach (var name in names)
        {
            Console.WriteLine($"Hello, {name}!");
        }

        for (int i = 0; i < 10; i++)
        {
            if (i % 2 == 0 && count < 5 || i == 7) count++;
            else if (i == 9) break;
            else continue;
        }

        object? obj = null;
        string result = obj switch
        {
            null => "null",
            string s when s.Length > 0 => s,
            _ => "other",
        };

        try
        {
            using var circle = new Circle(2.0);
            lock (people) { people.Add(new Person("Cy", 40)); }
            throw new InvalidOperationException("boom");
        }
        catch (InvalidOperationException ex) when (ex.Message.Length > 0)
        {
            Console.Error.WriteLine(ex);
        }
        finally
        {
            Console.WriteLine("done");
        }
    }
}
