import { Collection, Db } from 'mongodb'
import { DEFAULT_SETTINGS, Settings } from '../entity/settings'

const COLLECTION_NAME = 'settings'
const DOCUMENT_ID = 'app-settings'

type SettingsDocument = Settings & { _id: string }

export interface SettingsDAL {
	getSettings (): Promise<Settings>
	upsertSettings (settings: Settings): Promise<Settings>
}

export const createSettingsDAL = (db: Db): SettingsDAL => {
	const collection: Collection<SettingsDocument> = db.collection(COLLECTION_NAME)

	return {
		async getSettings (): Promise<Settings> {
			const document = await collection.findOne({ _id: DOCUMENT_ID })

			if (!document) {
				return structuredClone(DEFAULT_SETTINGS)
			}

			const { _id, ...settings } = document
			return settings
		},

		async upsertSettings (settings: Settings): Promise<Settings> {
			await collection.updateOne(
				{ _id: DOCUMENT_ID },
				{ $set: settings },
				{ upsert: true },
			)

			return settings
		},
	}
}
