"use client";
import { useId } from "react";
import Modal from "react-bootstrap/Modal";
import { useConfirmAction } from "@/components/global/actionfeedback";

/**
 * Ask before anything that stops a secret working.
 *
 * Replacing, revoking and leaving the programme all take effect the moment
 * the API answers, and whatever is calling with that secret starts getting
 * 401s right then. There is no undo for any of them, so none of them happen
 * on a single click.
 *
 * Same behaviour as the dashboard's delete modal: a failure keeps the modal
 * open with the reason in it rather than closing over the top of it
 */
const ConfirmModal = ({
	label = "",
	busyLabel = "",
	title = "Are you sure?",
	confirmText = "Yes",
	busyConfirmText = "Working...",
	failText = "That did not work. Please try again.",
	classStr = "btn btn-outline-light btn-sm text-uppercase",
	action = () => {},
	disabled = false,
	running = false,
	children = null,
}) => {
	const titleId = useId();

	const { show, pending, error, bodyRef, open, close, confirm, handleExited } =
		useConfirmAction({ action, failText });

	return (
		<>
			<button
				type="button"
				className={classStr}
				onClick={open}
				disabled={disabled}
			>
				{running && busyLabel ? busyLabel : label}
			</button>
			<Modal
				show={show}
				onHide={close}
				onExited={handleExited}
				backdrop={pending ? "static" : true}
				keyboard={!pending}
				animation={true}
				size={`sm`}
				aria-labelledby={titleId}
			>
				<Modal.Header closeButton>
					<div className="modal-title h5" id={titleId}>
						{title}
					</div>
				</Modal.Header>
				<div className="modal-body" ref={bodyRef}>
					{children}
					{error && (
						<div
							className="alert alert-danger py-2 px-3 mt-3 mb-0 small"
							role="alert"
						>
							{error}
						</div>
					)}
				</div>
				<div className="modal-footer">
					<button
						type="button"
						className="btn btn-secondary btn-sm"
						onClick={close}
						disabled={pending}
					>
						Close
					</button>
					<button
						type="button"
						className="btn btn-primary btn-sm"
						onClick={confirm}
						disabled={pending}
					>
						{pending ? (
							<>
								<span
									className="spinner-border spinner-border-sm me-1"
									aria-hidden="true"
								/>
								{busyConfirmText}
							</>
						) : error ? (
							"Try again"
						) : (
							confirmText
						)}
					</button>
				</div>
			</Modal>
		</>
	);
};

export default ConfirmModal;
