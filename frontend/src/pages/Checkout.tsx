import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCreateBooking } from '@/hooks/useStays';
import { EmptyState, ErrorState } from '@/components/StateViews';
import { BookingTicket } from '@/components/BookingTicket';
import type { Booking } from '@/types';

interface BookingDraft {
  stayId: number;
  stayTitle: string;
  stayImage: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  pricePerNight: number;
  totalPrice: number;
}

type Step = 'details' | 'payment' | 'confirmed';

export function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const draftState = location.state as BookingDraft | null;

  const [step, setStep] = useState<Step>('details');
  const [guestName, setGuestName] = useState(user?.name ?? '');
  const [guestEmail, setGuestEmail] = useState(user?.email ?? '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const { mutate, isPending, isError, error } = useCreateBooking();

  if (!draftState) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <EmptyState
          title="No booking in progress"
          description="Pick a stay and choose your dates to start a booking."
          action={
            <Link to="/" className="rounded-card bg-ink px-4 py-2 text-sm font-medium text-fog hover:bg-ink-light">
              Browse stays
            </Link>
          }
        />
      </div>
    );
  }

  const draft: BookingDraft = draftState;

  function handleDetailsSubmit(e: FormEvent) {
    e.preventDefault();
    setStep('payment');
  }

  function handlePaymentSubmit(e: FormEvent) {
    e.preventDefault();
    setIsProcessingPayment(true);
    // Payment is mocked: a short artificial delay stands in for a real charge,
    // then we create the booking against the backend.
    setTimeout(() => {
      mutate(
        {
          stayId: draft.stayId,
          guestName,
          guestEmail,
          checkIn: draft.checkIn,
          checkOut: draft.checkOut,
          guests: draft.guests,
        },
        {
          onSuccess: (booking) => {
            setIsProcessingPayment(false);
            setConfirmedBooking(booking);
            setStep('confirmed');
          },
          onError: () => setIsProcessingPayment(false),
        }
      );
    }, 900);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
      {step !== 'confirmed' && (
        <ol className="mb-8 flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-ink-muted">
          <li className={step === 'details' ? 'text-ink' : ''}>1. Your details</li>
          <li aria-hidden="true">—</li>
          <li className={step === 'payment' ? 'text-ink' : ''}>2. Payment</li>
          <li aria-hidden="true">—</li>
          <li>3. Confirmation</li>
        </ol>
      )}

      {step === 'details' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
          <form onSubmit={handleDetailsSubmit} className="flex flex-col gap-4 rounded-card border border-line bg-paper p-6">
            <h1 className="font-display text-2xl font-semibold text-ink">Who's staying?</h1>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink-light">Full name</span>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="rounded-card border border-line bg-fog px-3 py-2 text-sm text-ink focus:border-ink"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink-light">Email</span>
              <input
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="rounded-card border border-line bg-fog px-3 py-2 text-sm text-ink focus:border-ink"
              />
            </label>
            <button
              type="submit"
              className="mt-2 self-start rounded-card bg-ink px-5 py-2.5 text-sm font-medium text-fog hover:bg-ink-light"
            >
              Continue to payment
            </button>
          </form>
          <BookingSummary draft={draft} />
        </div>
      )}

      {step === 'payment' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
          <form onSubmit={handlePaymentSubmit} className="flex flex-col gap-4 rounded-card border border-line bg-paper p-6">
            <h1 className="font-display text-2xl font-semibold text-ink">Payment</h1>
            <p className="text-xs text-ink-muted">
              This is a mocked payment step for demo purposes — no real card is charged.
            </p>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink-light">Card number</span>
              <input
                type="text"
                required
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                pattern="[0-9 ]{12,19}"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="rounded-card border border-line bg-fog px-3 py-2 font-mono text-sm text-ink focus:border-ink"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-ink-light">Expiry</span>
                <input
                  type="text"
                  required
                  placeholder="MM/YY"
                  pattern="\d{2}/\d{2}"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="rounded-card border border-line bg-fog px-3 py-2 font-mono text-sm text-ink focus:border-ink"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-ink-light">CVC</span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  placeholder="123"
                  pattern="\d{3,4}"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  className="rounded-card border border-line bg-fog px-3 py-2 font-mono text-sm text-ink focus:border-ink"
                />
              </label>
            </div>

            {isError && (
              <ErrorState description={error instanceof Error ? error.message : 'Payment could not be completed.'} />
            )}

            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setStep('details')}
                className="rounded-card border border-line px-5 py-2.5 text-sm font-medium text-ink-light hover:border-ink hover:text-ink"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isProcessingPayment || isPending}
                className="flex-1 rounded-card bg-amber px-5 py-2.5 font-mono text-sm font-medium uppercase tracking-wide text-ink hover:bg-amber-dark disabled:opacity-60"
              >
                {isProcessingPayment || isPending ? 'Processing…' : `Pay $${draft.totalPrice}`}
              </button>
            </div>
          </form>
          <BookingSummary draft={draft} />
        </div>
      )}

      {step === 'confirmed' && confirmedBooking && (
        <div className="flex flex-col items-center gap-6">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold text-ink">You're booked</h1>
            <p className="mt-1 text-ink-muted">A confirmation has been sent to {confirmedBooking.guest_email}.</p>
          </div>
          <BookingTicket booking={confirmedBooking} stayTitle={draft.stayTitle} stayImage={draft.stayImage} />
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-card border border-ink px-5 py-2.5 text-sm font-medium text-ink hover:bg-ink hover:text-fog"
          >
            Back to browsing
          </button>
        </div>
      )}
    </div>
  );
}

function BookingSummary({ draft }: { draft: BookingDraft }) {
  return (
    <aside className="h-fit rounded-card border border-line bg-fog p-5">
      <h2 className="font-display text-lg font-medium text-ink">{draft.stayTitle}</h2>
      <img src={draft.stayImage} alt="" className="mt-3 aspect-video w-full rounded-card object-cover" />
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-muted">Check in</dt>
          <dd className="text-ink">{draft.checkIn}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-muted">Check out</dt>
          <dd className="text-ink">{draft.checkOut}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-muted">Guests</dt>
          <dd className="text-ink">{draft.guests}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 font-medium">
          <dt className="text-ink">Total</dt>
          <dd className="font-mono text-ink">${draft.totalPrice}</dd>
        </div>
      </dl>
    </aside>
  );
}
