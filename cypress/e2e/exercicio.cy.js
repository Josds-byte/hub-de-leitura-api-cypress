
/// <reference types="cypress" />

describe('Testes da Funcionalidade Catálogo de Livros', () => {

    let token;

    beforeEach(() => {
        cy.geraToken('admin@biblioteca.com', 'admin123').then(tkn => {
            token = tkn;
        });
    });

    // 1. GET - Listar livros com filtros e paginação
    it('GET - Deve listar livros com filtros e paginação', () => {
        cy.api({
            method: 'GET',
            url: 'books',
            qs: {
                limit: 5,
                offset: 0
            }
        }).then(response => {
            expect(response.status).to.equal(200);
            expect(response.body.books).to.be.an('array');
            expect(response.body.pagination.limit).to.equal(5);
            expect(response.body.pagination.offset).to.equal(0);
            expect(response.body.pagination.showing).to.be.at.most(5);

            const primeiroLivro = response.body.books[0];

            expect(primeiroLivro).to.have.property('category');
            expect(primeiroLivro).to.have.property('author');

            return cy.api({
                method: 'GET',
                url: 'books',
                qs: {
                    category: primeiroLivro.category,
                    author: primeiroLivro.author,
                    limit: 10
                }
            });
        }).then(response => {
            expect(response.status).to.equal(200);

            response.body.books.forEach(livro => {
                expect(livro.category).to.equal(
                    response.body.filters.category
                );
                expect(livro.author).to.include(
                    response.body.filters.author
                );
            });
        });
    });

    // 2. GET - Detalhes de um livro
    it('GET - Deve obter detalhes de um livro específico', () => {
        cy.api({
            method: 'GET',
            url: 'books'
        }).then(response => {
            expect(response.status).to.equal(200);

            const livroId = response.body.books[0].id;

            return cy.api({
                method: 'GET',
                url: `books/${livroId}`
            });
        }).then(response => {
            expect(response.status).to.equal(200);
            expect(response.body.book).to.have.property('id');
            expect(response.body.book).to.have.property('title');
            expect(response.body.book).to.have.property('author');
            expect(response.body.book).to.have.property('category');
            expect(response.body).to.have.property('availability');
            expect(response.body).to.have.property('statistics');
        });
    });

    // 3. POST - Cadastrar livro
    it('POST - Deve cadastrar um novo livro com sucesso', () => {
        const livro = {
            title: `Livro Teste ${Date.now()}`,
            author: 'Autor Cypress',
            category: 'Testes Automatizados',
            description: 'Livro criado durante teste automatizado',
            total_copies: 3
        };

        cy.api({
            method: 'POST',
            url: 'books',
            headers: {
                Authorization: token
            },
            body: livro
        }).then(response => {
            expect(response.status).to.equal(201);
            expect(response.body.message).to.equal(
                'Livro criado com sucesso.'
            );
            expect(response.body.book.title).to.equal(livro.title);
            expect(response.body.book.author).to.equal(livro.author);
            expect(response.body.book).to.have.property('id');
        });
    });

    // 4. POST - Rejeitar dados inválidos
    it('POST - Deve rejeitar livro com dados inválidos', () => {
        cy.api({
            method: 'POST',
            url: 'books',
            headers: {
                Authorization: token
            },
            body: {
                author: 'Autor sem título',
                category: 'Testes',
                total_copies: 2
            },
            failOnStatusCode: false
        }).then(response => {
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message');
            expect(response.body.field).to.equal('title');
        });
    });

    // 5. PUT - Atualizar livro
    it('PUT - Deve atualizar um livro previamente cadastrado', () => {
        const livro = {
            title: `Livro para atualizar ${Date.now()}`,
            author: 'Autor Cypress',
            category: 'Testes Automatizados',
            total_copies: 2
        };

        cy.api({
            method: 'POST',
            url: 'books',
            headers: {
                Authorization: token
            },
            body: livro
        }).then(response => {
            expect(response.status).to.equal(201);

            const livroId = response.body.book.id;

            return cy.api({
                method: 'PUT',
                url: `books/${livroId}`,
                headers: {
                    Authorization: token
                },
                body: {
                    title: 'Livro Cypress Atualizado',
                    author: livro.author,
                    category: 'QA',
                    total_copies: 2
                }
            });
        }).then(response => {
            expect(response.status).to.equal(200);
            expect(response.body.message).to.equal(
                'Livro atualizado com sucesso.'
            );
            expect(response.body.updatedFields).to.include('title');
        });
    });

    // 6. DELETE - Deletar livro
    it('DELETE - Deve deletar um livro previamente cadastrado', () => {
        const livro = {
            title: `Livro para deletar ${Date.now()}`,
            author: 'Autor Cypress',
            category: 'Testes Automatizados',
            total_copies: 1
        };

        cy.api({
            method: 'POST',
            url: 'books',
            headers: {
                Authorization: token
            },
            body: livro
        }).then(response => {
            expect(response.status).to.equal(201);

            const livroId = response.body.book.id;

            return cy.api({
                method: 'DELETE',
                url: `books/${livroId}`,
                headers: {
                    Authorization: token
                }
            });
        }).then(response => {
            expect(response.status).to.equal(200);
            expect(response.body.message).to.equal(
                'Livro deletado com sucesso.'
            );
            expect(response.body.deletedBook).to.have.property('id');
        });
    });

});
