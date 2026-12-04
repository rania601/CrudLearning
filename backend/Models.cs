namespace CrudApi;

/// <summary>Tout ce qui a un Id peut passer dans le CRUD générique.</summary>
public interface IEntity
{
    int Id { get; set; }
}

public class User : IEntity
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "user";
}

public class Product : IEntity
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string Category { get; set; } = "";
}

// "Task" existe déjà en C# (System.Threading.Tasks.Task), d'où le nom TaskItem.
public class TaskItem : IEntity
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public bool Done { get; set; }
}

/// <summary>Compte utilisé pour se connecter.</summary>
public class Account
{
    public string Email { get; set; } = "";
    // ⚠️ Pour apprendre uniquement : dans un vrai projet on stocke un HASH du mot de passe.
    public string Password { get; set; } = "";
    public string Name { get; set; } = "";
}

public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, string Name, string Email);
