describe('04 - Pago de servicios (Bill Pay)', () => {
  const username = 'test203582358'
  const password = '12345678'

  const fillBillPayForm = ({
    payeeName,
    address,
    city,
    state,
    zip,
    phone,
    account,
    verifyAccount,
    amount,
  }) => {
    cy.get('input[name="payee.name"]').clear().type(payeeName)
    cy.get('input[name="payee.address.street"]').clear().type(address)
    cy.get('input[name="payee.address.city"]').clear().type(city)
    cy.get('input[name="payee.address.state"]').clear().type(state)
    cy.get('input[name="payee.address.zipCode"]').clear().type(zip)
    cy.get('input[name="payee.phoneNumber"]').clear().type(phone)
    cy.get('input[name="payee.accountNumber"]').clear().type(account)
    cy.get('input[name="verifyAccount"]').clear().type(verifyAccount)
    cy.get('input[name="amount"]').clear().type(amount)
  }

  beforeEach(() => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()
    cy.contains('Accounts Overview').should('be.visible')
    cy.contains('a', 'Bill Pay').click()
  })

  it('Happy path: paga servicio con datos completos y valida ultima cuenta seleccionada', () => {
    cy.contains('a', 'Accounts Overview').click()
    cy.get('#accountTable a').then(($links) => {
      const last = $links[$links.length - 1]
      expect(last, 'Debe existir al menos una cuenta').to.exist
      const lastAccount = last.innerText.trim()

      cy.contains('a', 'Bill Pay').click()
      cy.get('select[name="fromAccountId"]').select(lastAccount)
      cy.get('select[name="fromAccountId"]').should('have.value', lastAccount)

      fillBillPayForm({
        payeeName: 'Juan Perez',
        address: 'Calle 10 # 20-30',
        city: 'Bogota',
        state: 'Cundinamarca',
        zip: '110111',
        phone: '3001234567',
        account: '987654321',
        verifyAccount: '987654321',
        amount: '50',
      })

      cy.get('input[value="Send Payment"]').click()
      cy.contains('Bill Payment Complete').should('be.visible')
      cy.contains('was successful.').should('be.visible')
    })
  })

  it('Negativo: numero de cuenta y verificacion no coinciden', () => {
    fillBillPayForm({
      payeeName: 'Maria Lopez',
      address: 'Cra 80 # 10-11',
      city: 'Cali',
      state: 'Valle',
      zip: '760001',
      phone: '3009871234',
      account: '12345678',
      verifyAccount: '99999999',
      amount: '25',
    })

    cy.get('input[value="Send Payment"]').click()
    cy.contains('The account numbers do not match.').should('be.visible')
  })

  it('Negativo: campos requeridos vacios', () => {
    cy.get('input[value="Send Payment"]').click()

    cy.contains('Payee name is required.').should('be.visible')
    cy.contains('Address is required.').should('be.visible')
    cy.contains('City is required.').should('be.visible')
    cy.contains('State is required.').should('be.visible')
    cy.contains('Zip Code is required.').should('be.visible')
    cy.contains('Phone number is required.').should('be.visible')
    cy.contains('Account number is required.').should('be.visible')
    cy.contains('The amount cannot be empty.').should('be.visible')
  })
})
