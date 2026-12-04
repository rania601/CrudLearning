using System.Collections.Concurrent;

namespace CrudApi;

/// <summary>
/// Authentification très simple pour apprendre :
/// à la connexion on génère un jeton (token) aléatoire, gardé en mémoire.
/// Le front renvoie ce jeton dans l'en-tête "Authorization: Bearer xxx".
/// (Dans un vrai projet on utiliserait plutôt des JWT + ASP.NET Core Identity.)
/// Les jetons sont perdus quand le serveur redémarre → il faut se reconnecter.
/// </summary>
public class AuthService(JsonDb db)
{
    private readonly ConcurrentDictionary<string, Account> _sessions = new();

    public LoginResponse? Login(LoginRequest request)
    {
        var account = db.Read(d => d.Accounts.FirstOrDefault(a =>
            a.Email.Equals(request.Email, StringComparison.OrdinalIgnoreCase) &&
            a.Password == request.Password));

        if (account is null) return null;

        var token = Guid.NewGuid().ToString("N");
        _sessions[token] = account;
        return new LoginResponse(token, account.Name, account.Email);
    }

    public void Logout(string token) => _sessions.TryRemove(token, out _);

    public bool IsValid(string token) => _sessions.ContainsKey(token);

    /// <summary>Extrait le jeton de l'en-tête "Authorization: Bearer xxx".</summary>
    public static string GetToken(HttpContext http)
    {
        var header = http.Request.Headers.Authorization.ToString();
        return header.StartsWith("Bearer ") ? header["Bearer ".Length..] : "";
    }
}
