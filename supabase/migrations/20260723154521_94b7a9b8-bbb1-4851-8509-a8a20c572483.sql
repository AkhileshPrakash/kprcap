
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'student');
CREATE TYPE public.attendance_status AS ENUM ('present', 'absent', 'od_internal', 'od_external', 'none');
CREATE TYPE public.od_category AS ENUM ('internal', 'external');
CREATE TYPE public.od_status AS ENUM ('pending', 'approved', 'rejected');

-- Profiles
CREATE TABLE public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  roll_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  photo_url TEXT,
  department TEXT DEFAULT 'ECE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- User roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;

-- Profiles policies
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "User insert own profile" ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Roles policies
CREATE POLICY "Users read own role" ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage roles" ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Attendance: hour 0 = Mentor Hour, 1..7 = Hour 1..7
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_number TEXT NOT NULL REFERENCES public.profiles(roll_number) ON DELETE CASCADE,
  date DATE NOT NULL,
  hour INT NOT NULL CHECK (hour BETWEEN 0 AND 7),
  status public.attendance_status NOT NULL DEFAULT 'present',
  course TEXT DEFAULT 'NA',
  faculty TEXT DEFAULT 'NA',
  lesson TEXT DEFAULT 'NA',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(roll_number, date, hour)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Student view own attendance" ON public.attendance FOR SELECT
  USING (roll_number IN (SELECT roll_number FROM public.profiles WHERE user_id = auth.uid())
         OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage attendance" ON public.attendance FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- OD requests
CREATE TABLE public.od_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket INT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  roll_number TEXT NOT NULL,
  category public.od_category NOT NULL,
  category_detail TEXT,
  address TEXT,
  purpose TEXT,
  event_activity TEXT,
  status public.od_status NOT NULL DEFAULT 'approved',
  acy TEXT DEFAULT '2026-27',
  sem TEXT DEFAULT 'Odd',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.od_requests TO authenticated;
GRANT ALL ON public.od_requests TO service_role;
ALTER TABLE public.od_requests ENABLE ROW LEVEL SECURITY;

CREATE SEQUENCE IF NOT EXISTS public.od_ticket_seq START 1000;
GRANT USAGE, SELECT ON SEQUENCE public.od_ticket_seq TO authenticated;

CREATE POLICY "User view own OD or admin" ON public.od_requests FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "User create own OD" ON public.od_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin manage OD" ON public.od_requests FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- OD dates
CREATE TABLE public.od_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  od_id UUID NOT NULL REFERENCES public.od_requests(id) ON DELETE CASCADE,
  od_date DATE NOT NULL,
  UNIQUE(od_id, od_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.od_dates TO authenticated;
GRANT ALL ON public.od_dates TO service_role;
ALTER TABLE public.od_dates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View OD dates via parent" ON public.od_dates FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.od_requests r WHERE r.id = od_id
                 AND (r.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));
CREATE POLICY "Create OD dates for own" ON public.od_dates FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.od_requests r WHERE r.id = od_id AND r.user_id = auth.uid()));
CREATE POLICY "Admin manage OD dates" ON public.od_dates FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Auto-create profile + student role on signup (metadata-driven)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, roll_number, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'roll_number', 'ROLL-' || SUBSTR(NEW.id::text, 1, 6)),
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email
  ) ON CONFLICT DO NOTHING;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'student'))
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER attendance_updated BEFORE UPDATE ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
