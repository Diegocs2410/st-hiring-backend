export type Currency = 'USD' | 'EUR' | 'GBP'

export interface PaymentMethods {
	cash: boolean
	creditCard: boolean
	comp: boolean
}

export interface TicketDisplay {
	showAvailableCount: boolean
	showSoldOut: boolean
}

export interface Settings {
	siteName: string
	supportEmail: string
	defaultCurrency: Currency
	timezone: string
	enableEmailNotifications: boolean
	maxTicketsPerOrder: number
	paymentMethods: PaymentMethods
	ticketDisplay: TicketDisplay
}

export const DEFAULT_SETTINGS: Settings = {
	siteName: 'See Tickets',
	supportEmail: 'support@seetickets.com',
	defaultCurrency: 'USD',
	timezone: 'UTC',
	enableEmailNotifications: true,
	maxTicketsPerOrder: 10,
	paymentMethods: {
		cash: true,
		creditCard: true,
		comp: false,
	},
	ticketDisplay: {
		showAvailableCount: true,
		showSoldOut: true,
	},
}

const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP']

export function isSettings (value: unknown): value is Settings {
	if (!value || typeof value !== 'object') {
		return false
	}

	const candidate = value as Record<string, unknown>

	if (typeof candidate.siteName !== 'string' || candidate.siteName.trim() === '') {
		return false
	}

	if (typeof candidate.supportEmail !== 'string' || candidate.supportEmail.trim() === '') {
		return false
	}

	if (!CURRENCIES.includes(candidate.defaultCurrency as Currency)) {
		return false
	}

	if (typeof candidate.timezone !== 'string' || candidate.timezone.trim() === '') {
		return false
	}

	if (typeof candidate.enableEmailNotifications !== 'boolean') {
		return false
	}

	if (
		typeof candidate.maxTicketsPerOrder !== 'number' ||
		!Number.isInteger(candidate.maxTicketsPerOrder) ||
		candidate.maxTicketsPerOrder < 1
	) {
		return false
	}

	const paymentMethods = candidate.paymentMethods as Record<string, unknown> | undefined
	if (
		!paymentMethods ||
		typeof paymentMethods.cash !== 'boolean' ||
		typeof paymentMethods.creditCard !== 'boolean' ||
		typeof paymentMethods.comp !== 'boolean'
	) {
		return false
	}

	const ticketDisplay = candidate.ticketDisplay as Record<string, unknown> | undefined
	if (
		!ticketDisplay ||
		typeof ticketDisplay.showAvailableCount !== 'boolean' ||
		typeof ticketDisplay.showSoldOut !== 'boolean'
	) {
		return false
	}

	return true
}
