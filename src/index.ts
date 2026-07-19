import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { knex } from 'knex'
import dbConfig from './knexfile'
import { createEventDAL } from './dal/events.dal'
import { createTicketDAL } from './dal/tickets.dal'
import { createSettingsDAL } from './dal/settings.dal'
import { createGetEventsController } from './controllers/get-events'
import { createGetSettingsController } from './controllers/get-settings'
import { createPostSettingsController } from './controllers/post-settings'
import { connectMongo } from './database/mongo'

async function bootstrap () {
	const Knex = knex(dbConfig.development)

	const eventDAL = createEventDAL(Knex)
	const ticketDAL = createTicketDAL(Knex)

	const mongoDb = await connectMongo()
	const settingsDAL = createSettingsDAL(mongoDb)

	const app = express()

	app.use(cors())
	app.use(express.json())

	app.use('/health', (_req, res) => {
		res.json({ status: 'ok' })
	})

	app.get('/events', createGetEventsController({
		eventsDAL: eventDAL,
		ticketsDAL: ticketDAL,
	}))

	app.get('/settings', createGetSettingsController({ settingsDAL }))
	app.post('/settings', createPostSettingsController({ settingsDAL }))

	app.use('/', (_req, res) => {
		res.json({ message: 'Hello API' })
	})

	app.use((
		error: unknown,
		_req: express.Request,
		res: express.Response,
		_next: express.NextFunction,
	) => {
		console.error('Unhandled API error', error)
		res.status(500).json({ error: 'Internal server error' })
	})

	app.listen(3000, () => {
		console.log('Server Started')
	})
}

bootstrap().catch((error) => {
	console.error('Failed to start server', error)
	process.exit(1)
})
