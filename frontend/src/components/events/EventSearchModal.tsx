import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Description, Kbd, Label, ListBox, Modal, OverlayTriggerStateContext } from "@heroui/react";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import { useTranslation } from "react-i18next";

import { Button, ResultsState, SearchField } from "@/components/ui";
import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { useEvents, useLanguage } from "@/hooks";
import type { Event } from "@/types";
import { formatDate } from "@/utils/formatDate";

export interface EventSearchModalProps {
	onClose?: () => void;
}

export const EventSearchModal = ({ onClose }: EventSearchModalProps = {}) => {
	const { t } = useTranslation();
	const { events, loading, error } = useEvents();
	const [searchTxt, setSearchTxt] = useState("");
	const [prevOpen, setPrevOpen] = useState(false);
	const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
	const [isDetailsOpen, setIsDetailsOpen] = useState(false);
	const pendingDetailsOpenRef = useRef(false);
	const openDetailsFrameRef = useRef<number | null>(null);
	const { language } = useLanguage();

	const overlayState = useContext(OverlayTriggerStateContext);
	const isOpen = overlayState?.isOpen ?? false;

	useEffect(() => {
		return () => {
			if (openDetailsFrameRef.current !== null) {
				window.cancelAnimationFrame(openDetailsFrameRef.current);
			}
		};
	}, []);

	const handleSearchDialogRef = useCallback((node: HTMLDivElement | null) => {
		if (node === null && pendingDetailsOpenRef.current) {
			pendingDetailsOpenRef.current = false;
			if (openDetailsFrameRef.current !== null) {
				window.cancelAnimationFrame(openDetailsFrameRef.current);
			}
			openDetailsFrameRef.current = window.requestAnimationFrame(() => {
				openDetailsFrameRef.current = null;
				setIsDetailsOpen(true);
			});
		}
	}, []);

	// Reset search text when closing the modal
	if (prevOpen !== isOpen) {
		setPrevOpen(isOpen);
		if (!isOpen) {
			setSearchTxt("");
		}
	}

	const query = searchTxt.trim().toLowerCase();
	const hasQuery = query.length > 0;

	const filteredEvents = useMemo(
		() => (query ? events.filter((event) => event.title.toLowerCase().includes(query)) : []),
		[events, query],
	);

	const openEvent = (id: string, close?: () => void) => {
		const event = events.find((item) => item.id === id) ?? null;
		if (!event) {
			return;
		}
		setSelectedEvent(event);
		if (overlayState?.isOpen) {
			pendingDetailsOpenRef.current = true;
		} else {
			setIsDetailsOpen(true);
		}
		close?.();
		overlayState?.close();
		onClose?.();
	};

	return (
		<>
			<Modal.Backdrop variant="blur">
				<Modal.Container placement="top" size="md" className="pt-14">
					<Modal.Dialog className="p-2 rounded-lg">
						{({ close }) => (
							<>
								<Modal.Header
									ref={handleSearchDialogRef}
									className="flex flex-row items-center  gap-1"
								>
									<SearchField
										variant="ghost"
										value={searchTxt}
										onChange={setSearchTxt}
										aria-label={t("EventSearchModal.searchPlaceholder")}
										placeholder={t("EventSearchModal.searchPlaceholder")}
										className="flex-1"
										autoFocus
									/>
									<Button
										type="button"
										size="sm"
										variant="ghost"
										onClick={() => {
											close();
											overlayState?.close();
											onClose?.();
										}}
										aria-label={t("EventSearchModal.closeSearch")}
									>
										<Kbd>
											<Kbd.Content>Esc</Kbd.Content>
										</Kbd>
									</Button>
								</Modal.Header>

								{hasQuery && (
									<Modal.Body>
										<ResultsState
											loading={loading}
											error={
												error
													? { message: t("EventSearchModal.eventsError") }
													: null
											}
											isEmpty={filteredEvents.length === 0}
											emptyMessage={
												events.length === 0
													? t("EventSearchModal.eventsEmpty")
													: t("EventSearchModal.noResults")
											}
											layout="list"
											skeletonClassName="h-12 w-full"
										>
											<OverlayScrollbarsComponent className="max-h-84 w-full">
												<ListBox
													aria-label={t(
														"EventSearchModal.searchPlaceholder",
													)}
													selectionMode="none"
													onAction={(key) =>
														openEvent(String(key), close)
													}
													className="w-full px-4"
												>
													{filteredEvents.map((event) => (
														<ListBox.Item
															key={event.id}
															id={event.id}
															textValue={event.title}
															className="rounded-lg"
														>
															<div className="flex flex-col">
																<Label className="font-medium text-default">
																	{event.title}
																</Label>
																<Description className="text-sm text-secondary">
																	{[
																		event.start_date,
																		event.end_date,
																	]
																		.map((date) => {
																			const d = formatDate(
																				date,
																				language,
																			);
																			return `${d.day} ${d.month}, ${d.hour}:${d.minute}`;
																		})
																		.join(" to ")}
																</Description>
															</div>
														</ListBox.Item>
													))}
												</ListBox>
											</OverlayScrollbarsComponent>
										</ResultsState>
									</Modal.Body>
								)}
							</>
						)}
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
			<Modal isOpen={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
				{selectedEvent && <EventDetailsModal event={selectedEvent} />}
			</Modal>
		</>
	);
};

export default EventSearchModal;
