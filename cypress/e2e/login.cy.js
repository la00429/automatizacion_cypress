describe('01 - Login en ParaBank', () => {
  const username = 'test203582358'
  const password = '12345678'

  it('Happy path: autentica un usuario registrado', () => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()

    cy.contains('Accounts Overview').should('be.visible')
    cy.contains('a', 'Log Out').should('be.visible')
  })

  it('Negativo: credenciales invalidas', () => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type('usuario_invalido')
    cy.get('input[name="password"]').clear().type('clave_invalida')
    cy.get('input[value="Log In"]').click()

    cy.contains('The username and password could not be verified.').should('be.visible')
  })

  it('Negativo: intenta ingresar con campos vacios', () => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear()
    cy.get('input[name="password"]').clear()
    cy.get('input[value="Log In"]').click()

    cy.contains('Please enter a username and password.').should('be.visible')
  })
})
