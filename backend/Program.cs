using CrudApi;
using CrudApi.Endpoints;

var builder = WebApplication.CreateBuilder(args);

// Autorise le front Angular (http://localhost:4200) à appeler l'API
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

// Injection de dépendances : une seule instance partagée (Singleton)
builder.Services.AddSingleton<JsonDb>();
builder.Services.AddSingleton<AuthService>();

var app = builder.Build();
app.UseCors();

// ---------- Authentification (routes publiques) ----------
var auth = app.MapGroup("/api/auth");

auth.MapPost("/login", (LoginRequest request, AuthService authService) =>
{
    var result = authService.Login(request);
    return result is null
        ? Results.Json(new { error = "Email ou mot de passe incorrect" }, statusCode: 401)
        : Results.Ok(result);
});

auth.MapPost("/logout", (HttpContext http, AuthService authService) =>
{
    authService.Logout(AuthService.GetToken(http));
    return Results.NoContent();
});

// ---------- CRUD (routes protégées : il faut être connecté) ----------
var api = app.MapGroup("/api").AddEndpointFilter(async (context, next) =>
{
    var authService = context.HttpContext.RequestServices.GetRequiredService<AuthService>();
    return authService.IsValid(AuthService.GetToken(context.HttpContext))
        ? await next(context)
        : Results.Unauthorized();
});

// Une petite fonction de validation par ressource : retourne un message d'erreur ou null.
api.MapCrud<User>("users", d => d.Users, u =>
    string.IsNullOrWhiteSpace(u.Name) ? "Le nom est obligatoire"
    : string.IsNullOrWhiteSpace(u.Email) ? "L'email est obligatoire"
    : null);

api.MapCrud<Product>("products", d => d.Products, p =>
    string.IsNullOrWhiteSpace(p.Name) ? "Le nom est obligatoire"
    : p.Price < 0 ? "Prix invalide"
    : null);

api.MapCrud<TaskItem>("tasks", d => d.Tasks, t =>
    string.IsNullOrWhiteSpace(t.Title) ? "Le titre est obligatoire" : null);

app.Run("http://localhost:3000");
