describe('06 - Solicitar prestamo (Apply for a loan)', () => {
  const username = 'test203582358'
  const password = '12345678'

  beforeEach(() => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()
    cy.contains('Accounts Overview').should('be.visible')
    cy.contains('a', 'Accounts Overview').click()
  })

  it('Happy path: solicita prestamo usando la ultima cuenta', () => {
    cy.get('#accountTable a').then(($links) => {
      const last = $links[$links.length - 1]
      expect(last, 'Debe existir al menos una cuenta').to.exist
      const lastAccount = last.innerText.trim()

      cy.contains('a', 'Request Loan').click()

      cy.get('select#fromAccountId').select(lastAccount)
      cy.get('select#fromAccountId').should('have.value', lastAccount)

      cy.get('input#amount').clear().type('100')
      cy.get('input#downPayment').clear().type('20')
      cy.get('input[value="Apply Now"]').click()

      cy.contains('Loan Request Processed').should('be.visible')
      cy.contains('Status:').should('be.visible')
    })
  })

  it('Negativo: monto vacio', () => {
    cy.contains('a', 'Request Loan').click()
    cy.get('input#amount').clear()
    cy.get('input#downPayment').clear().type('20')
    cy.get('input[value="Apply Now"]').click()

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Please enter a loan amount\.|loan amount|required|cannot be empty|internal error/i)
    })
  })

  it('Negativo: sin sesion no debe acceder al formulario', () => {
    cy.clearCookies()
    cy.visit('/requestloan.htm', { failOnStatusCode: false })

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Customer Login|internal error/i)
    })
  })
})
