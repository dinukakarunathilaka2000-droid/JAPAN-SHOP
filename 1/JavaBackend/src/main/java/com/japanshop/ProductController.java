package com.japanshop;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductRepository repository;

    public ProductController(ProductRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Product> getAll() {
        return repository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product add(@RequestBody Product product) {
        validate(product);
        product.setId(null);
        return repository.save(product);
    }

    @PutMapping("/{id}")
    public Product update(
            @PathVariable Long id,
            @RequestBody Product input) {

        validate(input);

        Product product = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Product not found"
            ));

        product.setName(input.getName().trim());
        product.setPrice(input.getPrice());
        product.setDescription(input.getDescription());
        product.setImageUrl(input.getImageUrl());

        return repository.save(product);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {

        if (!repository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Product not found"
            );
        }

        repository.deleteById(id);
    }

    private void validate(Product product) {
        if (product.getName() == null ||
            product.getName().isBlank() ||
            product.getPrice() < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid product information"
            );
        }
    }
}
