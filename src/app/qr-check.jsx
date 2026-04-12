"use client";

import Link from "next/link";
import { useMemo, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { getUserBookings } from "@/app/actions/seatActions";
import { useSession } from "next-auth/react";

function generateSessionId() {
  const digits = Math.floor(1000 + Math.random() * 9000); // 4-digit number
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26)); // A-Z
  return `LBG-${digits}-${letter}`;
}

export default function QrCheckIn() {
  const sessionId = useMemo(() => generateSessionId(), []);
  const { data: session } = useSession();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (session) {
      getUserBookings().then(bookings => {
        if (bookings.length > 0) {
          setBooking(bookings[0]);
        }
      });
    }
  }, [session]);

  return (
    <>
      <Navbar activePage="qr-checkin" forceDark={true} />

      {/* ── Check-In Section ── */}
      <section className="flex flex-col items-center px-4 py-12 md:py-20 bg-gray-50 min-h-[calc(100vh-65px)]">
        {/* Success Header */}
        <div className="flex flex-col items-center text-center mb-10 md:mb-14">
          {/* Success Icon */}
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-5">
            <svg
              className="w-9 h-9 md:w-11 md:h-11 text-emerald-500"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Seat Successfully Checked In
          </h2>
          <p className="text-gray-500 text-base md:text-lg">
            Your study space is now active and reserved.
          </p>
        </div>

        {/* Check-In Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full max-w-3xl mb-10 md:mb-14">
          {/* QR Panel */}
          <div className="flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-200 p-8 md:p-10 shadow-sm">
            {/* QR Corner Wrapper */}
            <div className="relative p-4">
              {/* Corner accents */}
              <span className="absolute top-0 left-0 w-5 h-5 border-t-[3px] border-l-[3px] border-emerald-500 rounded-tl-md" />
              <span className="absolute top-0 right-0 w-5 h-5 border-t-[3px] border-r-[3px] border-emerald-500 rounded-tr-md" />
              <span className="absolute bottom-0 left-0 w-5 h-5 border-b-[3px] border-l-[3px] border-emerald-500 rounded-bl-md" />
              <span className="absolute bottom-0 right-0 w-5 h-5 border-b-[3px] border-r-[3px] border-emerald-500 rounded-br-md" />

              {/* QR Code */}
              <div className="w-[120px] h-[120px] md:w-[140px] md:h-[140px] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${sessionId}`}
                  alt="QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <span className="mt-5 text-xs font-semibold tracking-widest text-gray-400 uppercase">
              Unique Session ID: {sessionId}
            </span>
          </div>

          {/* Info Panel */}
          <div className="flex flex-col gap-5">
            {/* Assigned Seat Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2">
                Assigned Seat
              </div>
              <div className="text-xl md:text-2xl font-bold text-gray-900 mb-1">
                Seat {booking ? booking.seat.id : "Loading..."}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <span>📍</span> {booking ? `${booking.seat.zone}, Floor ${booking.seat.floor}` : "Loading..."}
              </div>
            </div>

            {/* Check-In Status Card */}
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm">
              <div className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-3">
                Check-In Status
              </div>

              {/* Active indicator */}
              <div className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-3">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                </span>
                Active Now
              </div>

              <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
                <span>🕒</span> {booking ? `${new Date(booking.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} to ${new Date(booking.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} (${Math.round((new Date(booking.endTime) - new Date(booking.startTime)) / 3600000 * 10) / 10} hours)` : "Loading..."}
              </div>

              <div className="text-xs font-medium text-emerald-600 bg-emerald-50 inline-block px-3 py-1 rounded-full">
                Session active
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-8 py-3.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-200"
          >
            View My Bookings
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-8 py-3.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </section>
    </>
  );
}
