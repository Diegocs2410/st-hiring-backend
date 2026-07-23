const { faker } = require('@faker-js/faker')

const EVENT_COUNT = 100
const TICKETS_PER_EVENT = 500
const EVENT_CHUNK_SIZE = 100
const TICKET_CHUNK_SIZE = 1000
const TICKET_STATUSES = ['available', 'sold', 'reserved']

function chunkArray (items, size) {
	const chunks = []
	for (let i = 0; i < items.length; i += size) {
		chunks.push(items.slice(i, i + size))
	}
	return chunks
}

exports.seed = async function (knex) {
	console.log(`Seeding ${EVENT_COUNT} events...`)

	const eventRows = Array.from({ length: EVENT_COUNT }, () => ({
		name: faker.lorem.words(),
		description: faker.lorem.paragraph(),
		date: faker.date.future(),
		location: faker.location.city(),
	}))

	const insertedEvents = []
	for (const eventChunk of chunkArray(eventRows, EVENT_CHUNK_SIZE)) {
		const rows = await knex('events').insert(eventChunk).returning('id')
		insertedEvents.push(...rows)
	}

	console.log(
		`Seeding ${EVENT_COUNT * TICKETS_PER_EVENT} tickets in batches of ${TICKET_CHUNK_SIZE}...`,
	)

	const ticketRows = []
	for (const event of insertedEvents) {
		for (let j = 0; j < TICKETS_PER_EVENT; j++) {
			ticketRows.push({
				event_id: event.id,
				status: faker.helpers.arrayElement(TICKET_STATUSES),
				type: 'general',
				price: 1000,
			})
		}
	}

	const ticketChunks = chunkArray(ticketRows, TICKET_CHUNK_SIZE)
	for (let i = 0; i < ticketChunks.length; i++) {
		await knex.batchInsert('tickets', ticketChunks[i], TICKET_CHUNK_SIZE)
		console.log(`Tickets progress: ${i + 1}/${ticketChunks.length} batches`)
	}

	console.log('Seed complete.')
}
