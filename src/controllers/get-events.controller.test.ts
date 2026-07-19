import { createGetEventsController } from './get-events'

const createMockResponse = () => {
	const res = {
		statusCode: 200,
		body: undefined as unknown,
		status (code: number) {
			this.statusCode = code
			return this
		},
		json (payload: unknown) {
			this.body = payload
			return this
		},
	}

	return res
}

describe('get events controller', () => {
	it('returns a paginated payload and loads tickets in one batch', async () => {
		const eventsDAL = {
			getEventsPage: jest.fn().mockResolvedValue({
				items: [
					{ id: 1, name: 'Concert A', date: new Date(), location: 'Madrid', description: 'A' },
					{ id: 2, name: 'Concert B', date: new Date(), location: 'Barcelona', description: 'B' },
				],
				total: 25,
			}),
		}

		const ticketsDAL = {
			getTicketsByEvent: jest.fn(),
			getAvailableTicketsByEventIds: jest.fn().mockResolvedValue([
				{ id: 10, event_id: 1, type: 'general', status: 'available', price: 1000 },
				{ id: 11, event_id: 2, type: 'general', status: 'available', price: 2000 },
			]),
		}

		const controller = createGetEventsController({
			eventsDAL: eventsDAL as never,
			ticketsDAL: ticketsDAL as never,
		})
		const res = createMockResponse()

		await controller(
			{ query: { page: '2', limit: '12', q: 'concert' } } as never,
			res as never,
			jest.fn(),
		)

		expect(eventsDAL.getEventsPage).toHaveBeenCalledWith({
			page: 2,
			limit: 12,
			q: 'concert',
		})
		expect(ticketsDAL.getAvailableTicketsByEventIds).toHaveBeenCalledWith([1, 2])
		expect(ticketsDAL.getTicketsByEvent).not.toHaveBeenCalled()
		expect(res.body).toEqual({
			items: [
				expect.objectContaining({
					id: 1,
					availableTickets: [
						expect.objectContaining({ id: 10 }),
					],
				}),
				expect.objectContaining({
					id: 2,
					availableTickets: [
						expect.objectContaining({ id: 11 }),
					],
				}),
			],
			page: 2,
			limit: 12,
			total: 25,
			totalPages: 3,
			q: 'concert',
		})
	})

	it('clamps invalid pagination values to defaults', async () => {
		const eventsDAL = {
			getEventsPage: jest.fn().mockResolvedValue({ items: [], total: 0 }),
		}
		const ticketsDAL = {
			getTicketsByEvent: jest.fn(),
			getAvailableTicketsByEventIds: jest.fn().mockResolvedValue([]),
		}

		const controller = createGetEventsController({
			eventsDAL: eventsDAL as never,
			ticketsDAL: ticketsDAL as never,
		})
		const res = createMockResponse()

		await controller(
			{ query: { page: '0', limit: '999' } } as never,
			res as never,
			jest.fn(),
		)

		expect(eventsDAL.getEventsPage).toHaveBeenCalledWith({
			page: 1,
			limit: 50,
			q: undefined,
		})
		expect(res.body).toEqual({
			items: [],
			page: 1,
			limit: 50,
			total: 0,
			totalPages: 0,
			q: undefined,
		})
	})
})
