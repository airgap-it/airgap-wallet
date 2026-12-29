import { BaseStorage } from '@airgap/angular-core'
import { Network } from '@tezos-x/octez.connect-sdk'
import { ICoinProtocol, SerializedAirGapWallet } from '@airgap/coinlib-core'
import { ProtocolOptions } from '@airgap/coinlib-core/utils/ProtocolOptions'
import { Injectable } from '@angular/core'
import { Storage } from '@ionic/storage-angular'
import CordovaSQLiteDriver from 'localforage-cordovasqlitedriver'

import { SerializedAirGapMarketWalletGroup } from '../../models/AirGapMarketWalletGroup'

export type BeaconRequest = [string, any, ICoinProtocol]
export type themeOptions = 'light' | 'dark' | 'system'

export enum FiatCurrencyType {
  USD = 'usd',
  EUR = 'eur',
  GBP = 'gbp',
  CHF = 'chf'
}

export const FIAT_CURRENCY_SYMBOL: Record<FiatCurrencyType, string> = {
  [FiatCurrencyType.USD]: '$',
  [FiatCurrencyType.EUR]: '€',
  [FiatCurrencyType.GBP]: '£',
  [FiatCurrencyType.CHF]: 'CHF'
}

export const FIAT_CURRENCY_NAME: Record<FiatCurrencyType, string> = {
  [FiatCurrencyType.USD]: 'US Dollar',
  [FiatCurrencyType.EUR]: 'Euro',
  [FiatCurrencyType.GBP]: 'British Pound',
  [FiatCurrencyType.CHF]: 'Swiss Franc'
}

export enum LanguagesType {
  EN = 'en',
  DE = 'de',
  ES = 'es',
  RU = 'ru',
  FR = 'fr',
  PT_BR = 'pt_BR',
  ZH_CN = 'zh_CN'
}

export interface SerializedBeaconRequest {
  messageId: string
  payload: any
  protocolIdentifier: string
  network: Network
}

export enum WalletStorageKey {
  INTRODUCTION = 'introduction',
  WALLET_INTRODUCTION = 'walletIntroduction',
  CAMERA_PERMISSION_ASKED = 'cameraPermissionAsked',
  DEEP_LINK = 'deepLink',
  PUSH_INTRODUCTION = 'pushIntroduction',
  WALLET = 'wallets',
  WALLET_GROUPS = 'walletGroups',
  LAST_TX_BROADCAST = 'lastTxBroadcast',
  USER_ID = 'user_id',
  BEACON_REQUESTS = 'BEACON_REQUESTS',
  PENDING_REQUEST = 'PENDING_REQUEST',
  GENERIC_SUBPROTOCOLS = 'GENERIC_SUBPROTOCOLS',
  CONTRACT_ADDRESSES = 'CONTRACT_ADDRESSES',
  THEME = 'theme',
  LANGUAGE_TYPE = 'LANGUAGE_TYPE',
  FIAT_CURRENCY = 'FIAT_CURRENCY',
  ISOLATED_MODULES_ONBOARDING_DISABLED = 'ISOLATED_MODULES_ONBOARDING_DISABLED',
  KNOX_BANNER_DISABLED = 'KNOX_BANNER_DISABLED',
  RECEIVE_ETH_FROM_BASE = 'RECEIVE_ETH_FROM_BASE',
  BALANCE_HIDDEN = 'BALANCE_HIDDEN'
}

interface IBroadcastTransaction {
  protocol: string
  accountIdentifier: string
  date: number
}

interface WalletStorageKeyReturnType {
  [WalletStorageKey.INTRODUCTION]: boolean
  [WalletStorageKey.WALLET_INTRODUCTION]: boolean
  [WalletStorageKey.CAMERA_PERMISSION_ASKED]: boolean
  [WalletStorageKey.DEEP_LINK]: boolean
  [WalletStorageKey.PUSH_INTRODUCTION]: boolean
  [WalletStorageKey.WALLET]: SerializedAirGapWallet[] | undefined
  [WalletStorageKey.WALLET_GROUPS]: SerializedAirGapMarketWalletGroup[] | undefined
  [WalletStorageKey.LAST_TX_BROADCAST]: IBroadcastTransaction | undefined
  [WalletStorageKey.USER_ID]: string | undefined
  [WalletStorageKey.BEACON_REQUESTS]: SerializedBeaconRequest[]
  [WalletStorageKey.PENDING_REQUEST]: SerializedBeaconRequest[]
  [WalletStorageKey.GENERIC_SUBPROTOCOLS]: Record<string, ProtocolOptions>
  [WalletStorageKey.CONTRACT_ADDRESSES]: Record<string, { address: string; configuration?: any }>
  [WalletStorageKey.THEME]: themeOptions
  [WalletStorageKey.LANGUAGE_TYPE]: LanguagesType | undefined
  [WalletStorageKey.FIAT_CURRENCY]: FiatCurrencyType | undefined
  [WalletStorageKey.ISOLATED_MODULES_ONBOARDING_DISABLED]: boolean
  [WalletStorageKey.KNOX_BANNER_DISABLED]: boolean
  [WalletStorageKey.RECEIVE_ETH_FROM_BASE]: boolean
  [WalletStorageKey.BALANCE_HIDDEN]: boolean
}

type WalletStorageKeyReturnDefaults = { [key in WalletStorageKey]: WalletStorageKeyReturnType[key] }

const defaultValues: WalletStorageKeyReturnDefaults = {
  [WalletStorageKey.INTRODUCTION]: false,
  [WalletStorageKey.WALLET_INTRODUCTION]: false,
  [WalletStorageKey.CAMERA_PERMISSION_ASKED]: false,
  [WalletStorageKey.DEEP_LINK]: false,
  [WalletStorageKey.PUSH_INTRODUCTION]: false,
  [WalletStorageKey.WALLET]: undefined,
  [WalletStorageKey.WALLET_GROUPS]: undefined,
  [WalletStorageKey.LAST_TX_BROADCAST]: undefined,
  [WalletStorageKey.USER_ID]: undefined,
  [WalletStorageKey.BEACON_REQUESTS]: [],
  [WalletStorageKey.PENDING_REQUEST]: [],
  [WalletStorageKey.GENERIC_SUBPROTOCOLS]: {},
  [WalletStorageKey.CONTRACT_ADDRESSES]: {},
  [WalletStorageKey.THEME]: undefined,
  [WalletStorageKey.LANGUAGE_TYPE]: undefined,
  [WalletStorageKey.FIAT_CURRENCY]: undefined,
  [WalletStorageKey.ISOLATED_MODULES_ONBOARDING_DISABLED]: false,
  [WalletStorageKey.KNOX_BANNER_DISABLED]: false,
  [WalletStorageKey.RECEIVE_ETH_FROM_BASE]: false,
  [WalletStorageKey.BALANCE_HIDDEN]: false
}

@Injectable({
  providedIn: 'root'
})
export class WalletStorageService extends BaseStorage<WalletStorageKey, WalletStorageKeyReturnType> {
  public constructor(storage: Storage) {
    super(storage, defaultValues, [CordovaSQLiteDriver])
  }

  public async getCache<T>(key: string): Promise<T> {
    const storage = await this.getStorage()
    return storage.get(`cache-${key}`)
  }

  public async setCache<T>(key: string, value: T): Promise<T> {
    const storage = await this.getStorage()
    return storage.set(`cache-${key}`, value)
  }
}
