import { Db, MongoClient } from 'mongodb'

let client: MongoClient | null = null

export async function connectMongo (uri = process.env.MONGO_URI): Promise<Db> {
	if (!uri) {
		throw new Error('MONGO_URI is not defined')
	}

	if (!client) {
		client = new MongoClient(uri)
		await client.connect()
	}

	return client.db(process.env.MONGO_DB_NAME ?? 'seetickets')
}

export async function closeMongo (): Promise<void> {
	if (client) {
		await client.close()
		client = null
	}
}
