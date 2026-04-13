describe('02 - Abrir nueva cuenta de ahorros', () => {
  const username = 'test203582358'
  const password = '12345678'

  beforeEach(() => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()
    cy.contains('Accounts Overview').should('be.visible')
  })

  it('Happy path: abre una cuenta Savings desde una cuenta existente', () => {
    cy.contains('a', 'Open New Account').click()

    cy.get('select#fromAccountId option').its('length').should('be.greaterThan', 0)
    cy.get('select#type').select('SAVINGS')
    cy.get('input[value="Open New Account"]').click()

    cy.contains('Account Opened!').should('be.visible')
    cy.contains('Congratulations, your account is now open.').should('be.visible')
    cy.get('#newAccountId').should('be.visible').and('not.be.empty')
  })

  it('Negativo: sin sesion no debe permitir abrir cuenta', () => {
    cy.clearCookies()
    cy.visit('/openaccount.htm', { failOnStatusCode: false })

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Customer Login|Please enter a username and password|internal error/i)
    })
  })

  it('Negativo: sesion expirada antes de enviar formulario', () => {
    cy.contains('a', 'Open New Account').click()
    cy.get('select#type').select('SAVINGS')

    cy.clearCookies()
    cy.get('input[value="Open New Account"]').click()

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Customer Login|internal error/i)
    })
  })
})
