import { ClipboardService } from '@airgap/angular-core'
import { Component } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { NavController } from '@ionic/angular'
import { AirGapMarketWallet, MainProtocolSymbols, NetworkType } from '@airgap/coinlib-core'
import { Capacitor } from '@capacitor/core'

import { AccountProvider } from 'src/app/services/account/account.provider'
import { BrowserService } from 'src/app/services/browser/browser.service'
import { WalletStorageKey, WalletStorageService } from 'src/app/services/storage/storage'

@Component({
  selector: 'page-account-address',
  templateUrl: 'account-address.html',
  styleUrls: ['./account-address.scss']
})
export class AccountAddressPage {
  public wallet: AirGapMarketWallet
  public publicKey: string
  public protocolID: string
  public addressIndex: number
  private bridgeEnabled = false
  private preferenceRead = 0

  public constructor(
    private readonly navController: NavController,
    private readonly route: ActivatedRoute,

    private readonly clipboardProvider: ClipboardService,
    public readonly accountProvider: AccountProvider,
    private readonly walletStorage: WalletStorageService,
    private readonly browser: BrowserService
  ) {
    this.publicKey = this.route.snapshot.params.publicKey
    this.protocolID = this.route.snapshot.params.protocolID
    const addressIndex = this.route.snapshot.params.addressIndex
    if (addressIndex && addressIndex !== 'undefined') {
      this.addressIndex = parseInt(addressIndex, 10)
    }
    this.wallet = this.accountProvider.walletByPublicKeyAndProtocolAndAddressIndex(this.publicKey, this.protocolID, this.addressIndex)
  }

  public async ionViewWillEnter(): Promise<void> {
    const read = ++this.preferenceRead
    this.bridgeEnabled = false
    if (this.wallet.protocol.identifier !== MainProtocolSymbols.ETH) {
      return
    }

    const enabled = await this.walletStorage.get(WalletStorageKey.RECEIVE_ETH_FROM_BASE).catch(() => false)
    if (read === this.preferenceRead) {
      this.bridgeEnabled = enabled === true
    }
  }

  public get canBridgeFromBase(): boolean {
    if (!this.bridgeEnabled) {
      return false
    }

    const { protocol, receivingPublicAddress } = this.wallet
    return (
      protocol.identifier === MainProtocolSymbols.ETH &&
      protocol.options?.network?.type === NetworkType.MAINNET &&
      /^0x[0-9a-fA-F]{40}$/.test(receivingPublicAddress) &&
      !/^0x0{40}$/.test(receivingPublicAddress)
    )
  }

  public async reviewBaseBridge(): Promise<void> {
    if (!this.canBridgeFromBase) {
      return
    }

    const url = 'https://www.bitpont.com/bridge/base/eth/ethereum/eth/#bridgeTicket'
    // The receive page URL contains the account public key. Never send it as a referrer.
    if (Capacitor.getPlatform() === 'web') {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      await this.browser.openUrl(url)
    }
  }

  public async copyAddressToClipboard(): Promise<void> {
    await this.clipboardProvider.copyAndShowToast(this.wallet.receivingPublicAddress)
  }

  public async done(): Promise<void> {
    await this.navController.pop()
  }
}
