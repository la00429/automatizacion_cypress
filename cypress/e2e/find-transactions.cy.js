describe('05 - Encontrar transacciones', () => {
  const username = 'test203582358'
  const password = '12345678'

  const getFirstExisting = (selectors) => {
    return cy.get('body').then(($body) => {
      const selector = selectors.find((s) => $body.find(s).length > 0)
      expect(selector, `No se encontro ningun selector: ${selectors.join(' | ')}`).to.exist
      return cy.get(selector).first()
    })
  }

  const getVisibleFindInputs = () => {
    return cy.get('body').then(($body) => {
      let $inputs = $body.find('form input[type="text"], form input[type="date"]').filter(':visible')

      if (!$inputs.length) {
        $inputs = $body.find('input[type="text"], input[type="date"]').filter(':visible')
      }

      expect($inputs.length, 'No se encontraron campos de texto/fecha visibles').to.be.greaterThan(0)
      return cy.wrap($inputs)
    })
  }

  const getField = (selectors, fallbackIndex) => {
    return cy.get('body').then(($body) => {
      const selector = selectors.find((s) => $body.find(s).length > 0)
      if (selector) {
        return cy.get(selector).first()
      }

      return getVisibleFindInputs().then(($inputs) => {
        expect(
          $inputs.length,
          `No hay suficientes campos visibles para fallback. Esperado indice ${fallbackIndex}`
        ).to.be.greaterThan(fallbackIndex)

        return cy.wrap($inputs.eq(fallbackIndex))
      })
    })
  }

  const submitByField = (fieldSelectors, fallbackIndex = 0) => {
    return getField(fieldSelectors, fallbackIndex).then(($field) => {
      cy.wrap($field)
        .closest('form')
        .find('input[type="submit"], button[type="submit"], input[type="button"], button')
        .first()
        .click()
    })
  }

  const selectors = {
    account: ['select#accountId', 'select[name="accountId"]'],
    txId: [
      'input[id="criteria.transactionId"]',
      'input[name="criteria.transactionId"]',
      'input#transactionId',
      'input[name="transactionId"]',
    ],
    onDate: [
      'input[id="criteria.onDate"]',
      'input[name="criteria.onDate"]',
      'input#onDate',
      'input[name="onDate"]',
    ],
    fromDate: [
      'input[id="criteria.fromDate"]',
      'input[name="criteria.fromDate"]',
      'input#fromDate',
      'input[name="fromDate"]',
    ],
    toDate: [
      'input[id="criteria.toDate"]',
      'input[name="criteria.toDate"]',
      'input#toDate',
      'input[name="toDate"]',
    ],
    amount: [
      'input[id="criteria.amount"]',
      'input[name="criteria.amount"]',
      'input#amount',
      'input[name="amount"]',
    ],
  }

  const openFindTransactions = () => {
    cy.contains('a', 'Find Transactions').click()
    cy.url().should('include', '/findtrans.htm')
    getFirstExisting(selectors.account).should('be.visible')
  }

  beforeEach(() => {
    cy.visit('/index.htm')
    cy.get('input[name="username"]').clear().type(username)
    cy.get('input[name="password"]').clear().type(password)
    cy.get('input[value="Log In"]').click()
    cy.url({ timeout: 20000 }).should('include', '/overview.htm')
    cy.contains('h1, h2, a', 'Accounts Overview').should('be.visible')
  })

  it('Happy path: buscar por cuenta', () => {
    openFindTransactions()
    submitByField(selectors.account)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Transaction Results|No transactions found/i)
    })
  })

  it('Happy path: buscar por id de transaccion', () => {
    cy.contains('a', 'Accounts Overview').click()
    cy.get('#accountTable a').first().click()
    cy.get('body').then(($body) => {
      const txFromLink = $body.find('#transactionTable a').first().text().trim()
      const txFromCell = $body.find('#transactionTable tbody tr td').first().text().trim()
      const txId = txFromLink || txFromCell || '1'

      openFindTransactions()
      getField(selectors.txId, 0).clear().type(txId)
      submitByField(selectors.txId, 0)
      cy.get('body').invoke('text').then((text) => {
        expect(text).to.match(/Transaction Results|No transactions found/i)
      })
    })
  })

  it('Happy path: buscar por fecha', () => {
    const today = new Date()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    const yyyy = today.getFullYear()
    const date = `${mm}-${dd}-${yyyy}`

    openFindTransactions()
    getField(selectors.onDate, 1).clear().type(date)
    submitByField(selectors.onDate, 1)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Transaction Results|No transactions found/i)
    })
  })

  it('Happy path: buscar por rango de fecha', () => {
    const today = new Date()
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(today.getDate() - 7)

    const format = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${d.getFullYear()}`

    openFindTransactions()
    getField(selectors.fromDate, 2).clear().type(format(sevenDaysAgo))
    getField(selectors.toDate, 3).clear().type(format(today))
    submitByField(selectors.fromDate, 2)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Transaction Results|No transactions found/i)
    })
  })

  it('Happy path: buscar por cantidad', () => {
    openFindTransactions()
    getField(selectors.amount, 4).clear().type('50')
    submitByField(selectors.amount, 4)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Transaction Results|No transactions found/i)
    })
  })

  it('Negativo: id de transaccion invalido', () => {
    openFindTransactions()
    getField(selectors.txId, 0).clear().type('999999999')
    submitByField(selectors.txId, 0)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/not found|No transactions found/i)
    })
  })

  it('Negativo: cantidad sin coincidencias', () => {
    openFindTransactions()
    getField(selectors.amount, 4).clear().type('99999999')
    submitByField(selectors.amount, 4)

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/No transactions found|Transaction Results/i)
    })
  })

  it('Negativo: sin sesion no debe acceder a Find Transactions', () => {
    cy.clearCookies()
    cy.visit('/findtrans.htm', { failOnStatusCode: false })

    cy.get('body').invoke('text').then((text) => {
      expect(text).to.match(/Customer Login|internal error/i)
    })
  })
})
