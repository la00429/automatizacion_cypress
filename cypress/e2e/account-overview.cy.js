describe('03 - Consultar saldo y actividad de cuenta', () => {
  const username = 'test203582358'
  const password = '12345678'

  beforeEach(() => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()
    cy.contains('Accounts Overview').should('be.visible')
  })

  it('Happy path: consulta cuenta en periodo presente y tipo All', () => {
    cy.contains('a', 'Accounts Overview').click()
    cy.get('#accountTable a').first().click()

    cy.get('select#month').should('be.visible')
    cy.get('select#transactionType').select('All')
    cy.contains('button, input[type="submit"]', 'Go').first().click()

    cy.get('#transactionTable').should('be.visible')
  })

  it('Negativo: sin sesion no debe acceder a overview', () => {
    cy.clearCookies()
    cy.request({
      url: '/overview.htm',
      failOnStatusCode: false,
      followRedirect: false,
    }).then((response) => {
      expect([302, 500]).to.include(response.status)

      if (response.status === 302) {
        const location = response.headers.location || ''
        expect(location).to.match(/index\.htm|login/i)
      }

      if (response.status === 500) {
        expect(String(response.body)).to.match(/error|exception|internal/i)
      }
    })

    cy.visit('/index.htm')
    cy.contains('Customer Login').should('be.visible')
  })

  it('Negativo: consulta un id de cuenta inexistente', () => {
    cy.visit('/activity.htm?id=999999999', { failOnStatusCode: false })

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Error|internal error|not found/i)
    })
  })
})
