import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { signInAsGuest } from "../../store/reducers/auth/authSlice";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";

import styles from "./Landing.module.css";

const Landing = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const guestError = useSelector((state) => state.auth.guestError);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const isGuest = useSelector((state) => state.auth.user?.isGuest);

  const handleGuestLogin = () => {
    dispatch(signInAsGuest());
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.language}>
          <LanguageSwitcher />
        </div>

        <div className={styles.logo}>🎬</div>
        <h1 className={styles.brand}>Randomizeo</h1>

        <h2 className={styles.title}>{t("landing.title")}</h2>

        <p className={styles.description}>{t("landing.description")}</p>

        {isAuth ? (
            <Link to="/" className={styles.tryButton}>
                {t(isGuest ? "landing.continueGuest" : "landing.continue")}
                <span>→</span>
            </Link>
            ) : (
            <button
            type="button"
            className={styles.tryButton}
            onClick={handleGuestLogin}
            >
            {t("landing.try")}
            <span aria-hidden="true">→</span>
            </button>
        )}
        <p className={styles.hint}>{t("landing.noRegistration")}</p>

        {guestError && (
          <p className={styles.error} role="alert">
            {t("landing.error")}
          </p>
        )}

        <p className={styles.signIn}>
          {t("auth.haveAccount")} <Link to="/auth">{t("auth.signInLink")}</Link>
        </p>
      </div>
    </div>
  );
};

export default Landing;
