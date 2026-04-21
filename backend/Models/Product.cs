namespace ProductApi.Models;

public class Product 
{
    public int Id { get; set; } 

    public string Name { get; set; } = string.Empty; 

    public decimal Price { get; set; }

    public int IdCategoria { get; set; } // Chave que referencia a categoria à qual o produto pertence

     public string CategoryName { get; set; } = string.Empty;
}
