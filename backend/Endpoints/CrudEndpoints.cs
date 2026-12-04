namespace CrudApi.Endpoints;

/// <summary>
/// Crée les 5 routes CRUD classiques pour une collection (users, products, tasks...).
///
///   GET    /api/{name}       -> Read   (liste)
///   GET    /api/{name}/{id}  -> Read   (un élément)
///   POST   /api/{name}       -> Create
///   PUT    /api/{name}/{id}  -> Update
///   DELETE /api/{name}/{id}  -> Delete
/// </summary>
public static class CrudEndpoints
{
    public static RouteGroupBuilder MapCrud<T>(
        this RouteGroupBuilder api,
        string name,
        Func<DbData, List<T>> collection,
        Func<T, string?> validate) where T : class, IEntity
    {
        var group = api.MapGroup($"/{name}");
        var notFound = new { error = "Introuvable" };

        // READ - tous les éléments
        group.MapGet("/", (JsonDb db) => db.Read(collection));

        // READ - un élément par id
        group.MapGet("/{id:int}", (int id, JsonDb db) =>
        {
            var item = db.Read(d => collection(d).FirstOrDefault(i => i.Id == id));
            return item is null ? Results.NotFound(notFound) : Results.Ok(item);
        });

        // CREATE
        group.MapPost("/", (T item, JsonDb db) =>
        {
            if (validate(item) is { } error) return Results.BadRequest(new { error });

            db.Change(d =>
            {
                var list = collection(d);
                item.Id = list.Count == 0 ? 1 : list.Max(i => i.Id) + 1;
                list.Add(item);
                return item;
            });
            return Results.Created($"/api/{name}/{item.Id}", item);
        });

        // UPDATE
        group.MapPut("/{id:int}", (int id, T item, JsonDb db) =>
        {
            if (validate(item) is { } error) return Results.BadRequest(new { error });

            var found = db.Change(d =>
            {
                var list = collection(d);
                var index = list.FindIndex(i => i.Id == id);
                if (index == -1) return false;

                item.Id = id;
                list[index] = item;
                return true;
            });
            return found ? Results.Ok(item) : Results.NotFound(notFound);
        });

        // DELETE
        group.MapDelete("/{id:int}", (int id, JsonDb db) =>
        {
            var removed = db.Change(d => collection(d).RemoveAll(i => i.Id == id));
            return removed > 0 ? Results.NoContent() : Results.NotFound(notFound);
        });

        return group;
    }
}
