import { Route, Routes } from 'react-router';
import { MainLayout } from '../layouts/MainLayout/MainLayout';
import { ProfileLayout } from '../layouts/ProfileLayout/ProfileLayout';
import { AdminLayout } from '../layouts/AdminLayout/AdminLayout';
import { RequireUser } from './RequireUser';
import { Home } from '../pages/Home/Home';
import { Explore } from '../pages/Explore/Explore';
import { Login } from '../pages/Login/Login';
import { Register } from '../pages/Register/Register';
import { ForgotPassword, ResetPassword, VerifyEmail } from '../pages/PasswordReset/PasswordReset';
import { Books } from '../pages/Books/Books';
import { BookPage } from '../pages/BookDetail/BookPage';
import { Authors, CommunityAuthors } from '../pages/Authors/Authors';
import { AuthorDetail } from '../pages/AuthorDetail/AuthorDetail';
import { Quotes } from '../pages/Quotes/Quotes';
import { CommunityQuotes } from '../pages/Quotes/CommunityQuotes';
import { Stats } from '../pages/Stats/Stats';
import { Wishlist } from '../pages/Wishlist/Wishlist';
import { Account } from '../pages/Account/Account';
import { Profile } from '../pages/Profile/Profile';
import { Friends } from '../pages/Friends/Friends';
import { Messages } from '../pages/Messages/Messages';
import { Forum, ForumCategory, ForumThread, MyThreads, NewThread } from '../pages/Forum/Forum';
import { MyWall } from '../components/Wall/Wall';
import { AdminCatalog, AdminForum, AdminModeration, AdminReports, AdminRequests, AdminSummary, AdminUsers } from '../pages/Admin/AdminPages';
import { InfoPage } from '../pages/InfoPage/InfoPage';
import { NotFound } from '../pages/NotFound/NotFound';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Públicas */}
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="books/:id" element={<BookPage />} />
        <Route path="authors" element={<CommunityAuthors />} />
        <Route path="authors/:id" element={<AuthorDetail />} />
        <Route path="quotes" element={<CommunityQuotes />} />
        <Route path="u/:username" element={<Profile />} />
        <Route path="forum" element={<Forum />} />
        <Route path="forum/c/:id" element={<ForumCategory />} />
        <Route path="forum/threads/:id" element={<ForumThread />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="info/:slug" element={<InfoPage />} />

        {/* Con sesión */}
        <Route element={<RequireUser />}>
          <Route path="forum/new" element={<NewThread />} />

          <Route path="me" element={<ProfileLayout />}>
            <Route index element={<Books />} />
            <Route path="wall" element={<MyWall />} />
            <Route path="authors" element={<Authors />} />
            <Route path="quotes" element={<Quotes />} />
            <Route path="stats" element={<Stats />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="threads" element={<MyThreads />} />
            <Route path="friends" element={<Friends />} />
          </Route>
          {/* Mensajes va fuera del perfil: solo la bandeja, sin tu cabecera encima */}
          <Route path="me/messages" element={<Messages />} />
          <Route path="me/messages/:userId" element={<Messages />} />
          <Route path="account" element={<Account />} />

          {/* Administración */}
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminSummary />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="catalog" element={<AdminCatalog />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="forum" element={<AdminForum />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="moderation" element={<AdminModeration />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
