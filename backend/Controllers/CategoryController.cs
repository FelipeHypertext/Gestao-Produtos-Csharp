namespace ProductApi.Controllers;

using Microsoft.AspNetCore.Mvc;
using ProductApi.Data;
using ProductApi.Models;

[ApiController]
[Route("api/[controller]")]
public class CategoryController : ControllerBase
{
    // Metodo POST de Categoria
    [HttpPost]
    public IActionResult Criar([FromBody] Category categoria) 
    {
        if (string.IsNullOrWhiteSpace(categoria.Name)) 
        {
            return BadRequest("O nome da categoria é obrigatório."); 
        }

        categoria.Id = InMemoryStore.ProximoIdCategoria(); 

        InMemoryStore.Categorias.Add(categoria); 

        return CreatedAtAction( 
            nameof(BuscarPorId),         
            new { id = categoria.Id },   
            categoria                    
        );
    }

    // Metodo GET de Categoria
    [HttpGet]
    public IActionResult ListarTodos() 
    {
        return Ok(InMemoryStore.Categorias); 
    }

    
    [HttpGet("{id}")]
    public IActionResult BuscarPorId(int id) 
    {
        var categoria = InMemoryStore.Categorias 
            .FirstOrDefault(c => c.Id == id);    

        if (categoria == null) 
        {
            return NotFound("Categoria não encontrada."); 
        }

        return Ok(categoria); 
    }

    // Metodo DELETE
    [HttpDelete("{id}")]
    public IActionResult Excluir(int id) 
    {
        var categoria = InMemoryStore.Categorias 
            .FirstOrDefault(c => c.Id == id);    

        if (categoria == null) 
        {
            return NotFound("Categoria não encontrada.");
        }

        bool possuiProdutos = InMemoryStore.Produtos 
            .Any(p => p.IdCategoria == id);           

        if (possuiProdutos) 
        {
            return BadRequest("Não é possível excluir uma categoria que possui produtos associados.");
        }

        InMemoryStore.Categorias.Remove(categoria); 

        return NoContent(); 
    }
}
