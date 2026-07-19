import { Request, Response } from 'express'
import { EventDAL } from '../dal/events.dal'
import { TicketsDAL } from '../dal/tickets.dal'
import { Ticket } from '../entity/ticket'
import { asyncHandler } from './async-handler'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 12
const MAX_LIMIT = 50

function parsePositiveInt (
	value: unknown,
	fallback: number,
	max?: number,
): number {
	const parsed = Number(value)
	if (!Number.isInteger(parsed) || parsed < 1) {
		return fallback
	}

	if (max !== undefined && parsed > max) {
		return max
	}

	return parsed
}

function getTicketEventId (ticket: Ticket & { event_id?: number }) {
	return Number(ticket.eventId ?? ticket.event_id)
}

function groupTicketsByEventId (tickets: Array<Ticket & { event_id?: number }>) {
	const grouped = new Map<number, Ticket[]>()

	for (const ticket of tickets) {
		const eventId = getTicketEventId(ticket)

		if (!grouped.has(eventId)) {
			grouped.set(eventId, [])
		}

		grouped.get(eventId)?.push(ticket)
	}

	return grouped
}

export const createGetEventsController = ({
	eventsDAL,
	ticketsDAL,
}: {
	eventsDAL: EventDAL
	ticketsDAL: TicketsDAL
}) => asyncHandler(async (req: Request, res: Response) => {
	const page = parsePositiveInt(req.query.page, DEFAULT_PAGE)
	const limit = parsePositiveInt(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT)
	const q = typeof req.query.q === 'string' ? req.query.q : undefined

	const { items, total } = await eventsDAL.getEventsPage({ page, limit, q })
	const eventIds = items.map((event) => event.id)
	const availableTickets = await ticketsDAL.getAvailableTicketsByEventIds(eventIds)
	const ticketsByEventId = groupTicketsByEventId(availableTickets)

	const events = items.map((event) => ({
		...event,
		availableTickets: ticketsByEventId.get(event.id) ?? [],
	}))

	res.json({
		items: events,
		page,
		limit,
		total,
		totalPages: total === 0 ? 0 : Math.ceil(total / limit),
		q: q?.trim() || undefined,
	})
})
