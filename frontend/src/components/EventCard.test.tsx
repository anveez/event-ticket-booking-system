import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EventCard from "./EventCard";
import type { Event } from "../types";

const mockEvent: Event = {
  id: "event-1",
  eventCode: "EVT001",
  name: "Tech Conference",
  venue: "Kochi",
  category: "Technology",
  dateTime: "2099-12-31T10:00:00.000Z",
  ticketPrice: 500,
  seatsAvailable: 10
};

describe("EventCard", () => {
  it("disables Book when sold out", () => {
    render(
      <EventCard
        event={{ ...mockEvent, seatsAvailable: 0 }}
        onBook={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();
  });

  it("disables Book when the event has started", () => {
    render(
      <EventCard
        event={{ ...mockEvent, dateTime: "2000-01-01T10:00:00.000Z" }}
        onBook={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /event started/i })).toBeDisabled();
  });

  it("enables Book for an upcoming event with available seats", () => {
    render(<EventCard event={mockEvent} onBook={vi.fn()} />);

    expect(screen.getByRole("button", { name: /^book$/i })).toBeEnabled();
  });

  it("calls onBook when Book is clicked", () => {
    const onBook = vi.fn();

    render(<EventCard event={mockEvent} onBook={onBook} />);

    fireEvent.click(screen.getByRole("button", { name: /^book$/i }));

    expect(onBook).toHaveBeenCalledWith(mockEvent);
  });
});