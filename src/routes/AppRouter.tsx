import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../contexts/AuthContext';
import { useBooking } from '../contexts/BookingContext';
import { LoginModal } from '../components/auth/LoginModal';
import { ToastContainer } from '../components/common/ToastContainer';
import { DemoControlDrawer } from '../components/layout/DemoControlDrawer';
import { AccountOverviewPage } from '../pages/Account/AccountOverviewPage';
import { BookingHistoryPage } from '../pages/Account/BookingHistoryPage';
import { MyLotuSocietyPage } from '../pages/Account/MyLotuSocietyPage';
import { ProfilePage } from '../pages/Account/ProfilePage';
import { ForgotPasswordPage } from '../pages/Auth/ForgotPasswordPage';
import { LoginPage } from '../pages/Auth/LoginPage';
import { RegisterPage } from '../pages/Auth/RegisterPage';
import { AncillariesPage } from '../pages/Booking/AncillariesPage';
import { BookTicketsPage } from '../pages/Booking/BookTicketsPage';
import { ConfirmationPage } from '../pages/Booking/ConfirmationPage';
import { FlightResultsPage } from '../pages/Booking/FlightResultsPage';
import { ManageBookingPage } from '../pages/Booking/ManageBookingPage';
import { PassengerInfoPage } from '../pages/Booking/PassengerInfoPage';
import { PaymentSimPage } from '../pages/Booking/PaymentSimPage';
import { ReviewBookingPage } from '../pages/Booking/ReviewBookingPage';
import { ShoppingCartPage } from '../pages/Booking/ShoppingCartPage';
import { HomePage } from '../pages/Home/HomePage';
import { LotuSocietyHubPage } from '../pages/LotuSociety/LotuSocietyHubPage';
import { LotuSocietyPortalPage } from '../pages/LotuSociety/LotuSocietyPortalPage';
import { ProgramDetailPage } from '../pages/LotuSociety/ProgramDetailPage';
import { SeniorOfferPage } from '../pages/LotuSociety/SeniorOfferPage';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }
  return children;
};

const BookingStepGuard: React.FC<{
  minStep: 2 | 3 | 4 | 5;
  children: React.ReactElement;
}> = ({ minStep, children }) => {
  const { draft } = useBooking();

  const hasFlight =
    !!draft.outboundFlight &&
    !!draft.outboundFare &&
    (draft.searchCriteria.tripType === 'ONE_WAY' ||
      (!!draft.inboundFlight && !!draft.inboundFare));

  if (!hasFlight) {
    return <Navigate to={ROUTES.BOOKING_FLIGHTS} replace />;
  }

  if (minStep >= 3 && draft.passengers.length === 0) {
    return <Navigate to={ROUTES.BOOKING_PASSENGERS} replace />;
  }

  return children;
};

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTES.REGISTER_AUTH} element={<RegisterPage />} />
        <Route path={ROUTES.REGISTER_SHORT} element={<RegisterPage />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />

        <Route path={ROUTES.LOTUSOCIETY_HUB} element={<LotuSocietyHubPage />} />
        <Route path={ROUTES.LOTUSOCIETY_DETAIL} element={<ProgramDetailPage />} />
        <Route path={ROUTES.LOTUSOCIETY_PORTAL} element={<LotuSocietyPortalPage />} />
        <Route path={ROUTES.SENIOR_OFFER} element={<SeniorOfferPage />} />
        <Route path={ROUTES.VNA_SENIOR_OFFER} element={<SeniorOfferPage />} />
        <Route path={ROUTES.VNA_SENIOR_OFFER_SHORT} element={<SeniorOfferPage />} />

        <Route path={ROUTES.BOOK_TICKETS} element={<BookTicketsPage />} />
        <Route path={ROUTES.BOOK_TICKETS_SHORT} element={<BookTicketsPage />} />
        <Route path={ROUTES.BOOKING_FLIGHTS} element={<FlightResultsPage />} />
        <Route path={ROUTES.BOOKING_AVAILABILITY} element={<FlightResultsPage />} />
        <Route
          path={ROUTES.BOOKING_CART}
          element={
            <BookingStepGuard minStep={2}>
              <ShoppingCartPage />
            </BookingStepGuard>
          }
        />
        <Route
          path={ROUTES.BOOKING_PASSENGERS}
          element={
            <BookingStepGuard minStep={2}>
              <PassengerInfoPage />
            </BookingStepGuard>
          }
        />
        <Route
          path={ROUTES.BOOKING_EXTRAS}
          element={
            <BookingStepGuard minStep={3}>
              <AncillariesPage />
            </BookingStepGuard>
          }
        />
        <Route
          path={ROUTES.BOOKING_REVIEW}
          element={
            <BookingStepGuard minStep={4}>
              <ReviewBookingPage />
            </BookingStepGuard>
          }
        />
        <Route
          path={ROUTES.BOOKING_PAYMENT}
          element={
            <BookingStepGuard minStep={5}>
              <PaymentSimPage />
            </BookingStepGuard>
          }
        />
        <Route path={ROUTES.BOOKING_CONFIRMATION} element={<ConfirmationPage />} />
        <Route path={ROUTES.MANAGE_BOOKING} element={<ManageBookingPage />} />

        <Route
          path={ROUTES.ACCOUNT_OVERVIEW}
          element={
            <ProtectedRoute>
              <AccountOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.VNA_MY_ACCOUNT}
          element={
            <ProtectedRoute>
              <AccountOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ACCOUNT_PROFILE}
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.VNA_MY_PROFILE}
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ACCOUNT_LOTUSOCIETY}
          element={
            <ProtectedRoute>
              <MyLotuSocietyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.VNA_LOTUSOCIETY}
          element={
            <ProtectedRoute>
              <MyLotuSocietyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ACCOUNT_LOTUSOCIETY_ENROLL}
          element={
            <ProtectedRoute>
              <MyLotuSocietyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.VNA_LOTUSOCIETY_REQUEST}
          element={
            <ProtectedRoute>
              <MyLotuSocietyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.ACCOUNT_BOOKINGS}
          element={
            <ProtectedRoute>
              <BookingHistoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>

      <LoginModal />
      <DemoControlDrawer />
      <ToastContainer />
    </BrowserRouter>
  );
};
