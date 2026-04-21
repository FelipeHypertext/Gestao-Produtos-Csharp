namespace ProductApi.Controllers;

using Microsoft.AspNetCore.Mvc;
using ProductApi.Data;
using ProductApi.Models;

[ApiController]
[Route("api/[controller]")]
public class ProductController : ControllerBase
{
    //Metodo POST de produto
    [HttpPost]
    public IActionResult Criar([FromBody] Product produto) 
    {
        if (string.IsNullOrWhiteSpace(produto.Name)) 
        {
            return BadRequest("O nome do produto é obrigatório."); 
        }

        if (produto.Price < 0) 
        {
            return BadRequest("O preço não pode ser negativo."); 
        }

        var categoriaExistente = InMemoryStore.Categorias 
            .FirstOrDefault(c => c.Id == produto.IdCategoria); 

        if (categoriaExistente == null) 
        {
            return BadRequest("Categoria informada não existe."); 
        }

        produto.Id = InMemoryStore.ProximoIdProduto(); 

        InMemoryStore.Produtos.Add(produto); 

        return CreatedAtAction(              
            nameof(BuscarPorId),            
            new { id = produto.Id },        
            produto                         
        );
    }

    // Metodo GET de produto
    [HttpGet]
    public IActionResult ListarTodos() 
    {
        var resultado = InMemoryStore.Produtos 
            .Select(p => new                  
            {
                p.Id,                         
                p.Name,                       
                p.Price,                      
                p.IdCategoria,                
                CategoryName = InMemoryStore.Categorias 
                    .FirstOrDefault(c => c.Id == p.IdCategoria)?.Name ?? "Sem categoria"
            })
            .ToList(); // Materializa a consulta LINQ em uma lista

        return Ok(resultado);
    }

    [HttpGet("{id}")]
    public IActionResult BuscarPorId(int id) 
    {
        var produto = InMemoryStore.Produtos  
            .FirstOrDefault(p => p.Id == id);

        if (produto == null)
        {
            return NotFound("Produto não encontrado."); 
        }

        var categoria = InMemoryStore.Categorias 
            .FirstOrDefault(c => c.Id == produto.IdCategoria);

        var resultado = new 
        {
            produto.Id,         
            produto.Name,       
            produto.Price,      
            produto.IdCategoria, 
            CategoryName = categoria?.Name ?? "Sem categoria" 
        };

        return Ok(resultado);
    }
}
