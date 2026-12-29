import { MainProtocolSymbols, NetworkType, SubProtocolSymbols } from '@airgap/coinlib-core'
import { ActivatedRoute } from '@angular/router'
import { Capacitor } from '@capacitor/core'
import { AccountProvider } from 'src/app/services/account/account.provider'
import { BrowserService } from 'src/app/services/browser/browser.service'
import { WalletStorageKey, WalletStorageService } from 'src/app/services/storage/storage'

import { AccountAddressPage } from './account-address'

describe('Receiving Ethereum ETH from Base', () => {
  const url = 'https://www.bitpont.com/bridge/base/eth/ethereum/eth/#bridgeTicket'
  const address = '0x1111111111111111111111111111111111111111'
  let read: jasmine.Spy
  let openNative: jasmine.Spy
  let openWeb: jasmine.Spy

  function receive(
    identifier: string = MainProtocolSymbols.ETH,
    type = NetworkType.MAINNET,
    receivingPublicAddress = address
  ): AccountAddressPage {
    const wallet = { protocol: { identifier, options: { network: { type } } }, receivingPublicAddress }
    const route = { snapshot: { params: { publicKey: 'example-key', protocolID: identifier } } }
    return new AccountAddressPage(
      undefined,
      (route as unknown) as ActivatedRoute,
      undefined,
      ({ walletByPublicKeyAndProtocolAndAddressIndex: () => wallet } as unknown) as AccountProvider,
      ({ get: read } as unknown) as WalletStorageService,
      ({ openUrl: openNative } as unknown) as BrowserService
    )
  }

  beforeEach(() => {
    read = jasmine.createSpy().and.resolveTo(true)
    openNative = jasmine.createSpy()
    openWeb = spyOn(window, 'open')
  })

  it('only opens a fixed quote after opt-in and explicit review', async () => {
    spyOn(Capacitor, 'getPlatform').and.returnValue('web')
    const page = receive()
    expect(page.canBridgeFromBase).toBe(false)
    await page.ionViewWillEnter()
    expect(read).toHaveBeenCalledWith(WalletStorageKey.RECEIVE_ETH_FROM_BASE)
    expect(page.canBridgeFromBase).toBe(true)
    expect(openWeb).not.toHaveBeenCalled()
    await page.reviewBaseBridge()
    expect(openWeb).toHaveBeenCalledOnceWith(url, '_blank', 'noopener,noreferrer')
    expect(openNative).not.toHaveBeenCalled()
  })

  it('uses the external browser service on native platforms', async () => {
    spyOn(Capacitor, 'getPlatform').and.returnValue('ios')
    const page = receive()
    await page.ionViewWillEnter()
    await page.reviewBaseBridge()
    expect(openNative).toHaveBeenCalledOnceWith(url)
    expect(openWeb).not.toHaveBeenCalled()
  })

  it('hides the action if the setting is disabled, unreadable or malformed', async () => {
    const page = receive()
    await page.ionViewWillEnter()
    for (const value of [false, undefined, 'true', 1]) {
      read.and.resolveTo(value)
      await page.ionViewWillEnter()
      expect(page.canBridgeFromBase).toBe(false)
    }
    read.and.rejectWith(new Error('Unavailable'))
    await page.ionViewWillEnter()
    expect(page.canBridgeFromBase).toBe(false)
  })

  it('ignores a late preference read after returning with the setting disabled', async () => {
    const page = receive()
    let finish: (enabled: boolean) => void
    read.and.returnValue(new Promise<boolean>((resolve) => (finish = resolve)))
    const first = page.ionViewWillEnter()
    read.and.resolveTo(false)
    await page.ionViewWillEnter()
    finish(true)
    await first
    expect(page.canBridgeFromBase).toBe(false)
  })

  it('excludes tokens, other chains, custom networks and invalid recipients', async () => {
    for (const page of [
      receive(MainProtocolSymbols.BASE),
      receive(MainProtocolSymbols.OPTIMISM),
      receive(SubProtocolSymbols.ETH_ERC20),
      receive(MainProtocolSymbols.ETH, NetworkType.TESTNET),
      receive(MainProtocolSymbols.ETH, NetworkType.CUSTOM),
      receive(MainProtocolSymbols.ETH, NetworkType.MAINNET, ''),
      receive(MainProtocolSymbols.ETH, NetworkType.MAINNET, '0x1234'),
      receive(MainProtocolSymbols.ETH, NetworkType.MAINNET, '0x' + '0'.repeat(40))
    ]) {
      await page.ionViewWillEnter()
      expect(page.canBridgeFromBase).toBe(false)
      await page.reviewBaseBridge()
    }
    expect(openNative).not.toHaveBeenCalled()
    expect(openWeb).not.toHaveBeenCalled()
  })
})
