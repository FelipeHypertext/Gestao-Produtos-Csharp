namespace ProductApi.Data;

using ProductApi.Models;

public static class InMemoryStore // Classe estática: existe durante toda a execução da aplicação
{
    private static int _contadorIdCategoria = 1; // Contador privado para gerar IDs únicos de categorias

    private static int _contadorIdProduto = 1; // Contador privado para gerar IDs únicos de produtos

    public static List<Category> Categorias { get; } = new List<Category>(); // Lista pública de categorias

    public static List<Product> Produtos { get; } = new List<Product>(); // Lista pública de produtos

    public static int ProximoIdCategoria() => _contadorIdCategoria++; // Retorna o ID atual e incrementa o contador

    public static int ProximoIdProduto() => _contadorIdProduto++; // Retorna o ID atual e incrementa o contador
}
