using System.Text.Json;

namespace CrudApi;

/// <summary>Contenu complet du fichier data/db.json.</summary>
public class DbData
{
    public List<Account> Accounts { get; set; } = [];
    public List<User> Users { get; set; } = [];
    public List<Product> Products { get; set; } = [];
    public List<TaskItem> Tasks { get; set; } = [];
}

/// <summary>
/// Mini "base de données" : un simple fichier JSON lu/écrit sur le disque.
/// Un verrou (lock) évite que deux requêtes écrivent en même temps.
/// </summary>
public class JsonDb
{
    private static readonly JsonSerializerOptions Options =
        new(JsonSerializerDefaults.Web) { WriteIndented = true };

    private readonly string _file;
    private readonly Lock _lock = new();

    public JsonDb(IWebHostEnvironment env)
    {
        _file = Path.Combine(env.ContentRootPath, "data", "db.json");
        Directory.CreateDirectory(Path.GetDirectoryName(_file)!);
        if (!File.Exists(_file)) Save(Seed());
    }

    /// <summary>Lecture seule.</summary>
    public T Read<T>(Func<DbData, T> query)
    {
        lock (_lock) return query(Load());
    }

    /// <summary>Lecture + modification + sauvegarde.</summary>
    public T Change<T>(Func<DbData, T> change)
    {
        lock (_lock)
        {
            var data = Load();
            var result = change(data);
            Save(data);
            return result;
        }
    }

    private DbData Load() =>
        JsonSerializer.Deserialize<DbData>(File.ReadAllText(_file), Options) ?? new DbData();

    private void Save(DbData data) =>
        File.WriteAllText(_file, JsonSerializer.Serialize(data, Options));

    private static DbData Seed() => new()
    {
        Accounts =
        [
            new() { Email = "admin@example.com", Password = "admin123", Name = "Admin" },
        ],
        Users =
        [
            new() { Id = 1, Name = "Alice Martin", Email = "alice@example.com", Role = "admin" },
            new() { Id = 2, Name = "Bob Durand", Email = "bob@example.com", Role = "user" },
        ],
        Products =
        [
            new() { Id = 1, Name = "Clavier", Price = 49.9m, Stock = 12, Category = "Informatique" },
            new() { Id = 2, Name = "Souris", Price = 19.5m, Stock = 30, Category = "Informatique" },
            new() { Id = 3, Name = "Lampe", Price = 25m, Stock = 5, Category = "Maison" },
        ],
        Tasks =
        [
            new() { Id = 1, Title = "Apprendre le GET", Done = true },
            new() { Id = 2, Title = "Apprendre le POST", Done = false },
            new() { Id = 3, Title = "Apprendre le PUT et le DELETE", Done = false },
        ],
    };
}
