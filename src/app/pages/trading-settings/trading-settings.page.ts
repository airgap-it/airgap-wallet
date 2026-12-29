import { InternalStorageKey, InternalStorageService } from '@airgap/angular-core'
import { Component } from '@angular/core'
import { WalletStorageKey, WalletStorageService } from 'src/app/services/storage/storage'

@Component({
  selector: 'app-trading-settings',
  templateUrl: './trading-settings.page.html',
  styleUrls: ['./trading-settings.page.scss']
})
export class TradingSettingsPage {
  public useMtPerelin: boolean = false

  public receiveFromBase = false
  public updatingBridge = true
  public bridgeSettingError = false

  public constructor(private readonly storageService: InternalStorageService, private readonly walletStorage: WalletStorageService) {
    this.storageService.get(InternalStorageKey.SETTINGS_TRADING_USE_MTPELERIN).then((value) => {
      this.useMtPerelin = value
    })
  }

  public async ionViewWillEnter(): Promise<void> {
    this.updatingBridge = true
    this.bridgeSettingError = false
    try {
      this.receiveFromBase = (await this.walletStorage.get(WalletStorageKey.RECEIVE_ETH_FROM_BASE)) === true
    } catch {
      this.bridgeSettingError = true
    } finally {
      this.updatingBridge = false
    }
  }

  public async toggleBaseBridge(toggle: { checked: boolean }): Promise<void> {
    this.updatingBridge = true
    this.bridgeSettingError = false
    const enabled = toggle.checked
    try {
      await this.walletStorage.set(WalletStorageKey.RECEIVE_ETH_FROM_BASE, enabled)
      this.receiveFromBase = enabled
    } catch {
      toggle.checked = this.receiveFromBase
      this.bridgeSettingError = true
    } finally {
      this.updatingBridge = false
    }
  }

  public async toggleUseMtPerelin(event: any) {
    const value = event.detail.checked
    await this.storageService.set(InternalStorageKey.SETTINGS_TRADING_USE_MTPELERIN, value)
  }

  public navigate(path: string) {
    window.open(path, '_blank')
  }
}
