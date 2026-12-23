import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch } from "react-redux";
import { signOut } from "../../store/reducers/auth/authSlice";

import  LeftUpShadow  from '../Gradients/LeftUpShadow'
import  RightUpShadow  from '../Gradients/RightUpShadow'
import  DownShadow  from '../Gradients/DownShadow'

import styles from "./BurgerModal.module.css"

const BurgerModal = ({isOpen, onClose}) => {
    const { t } = useTranslation()
    const dispatch = useDispatch();
    const isGuest = useSelector((state) => state.auth.user?.isGuest);
    const userName = useSelector((state) => state.auth.user.name)
    const navigate = useNavigate()

    useEffect(() => {

        const lefShadow = document.querySelector('[data-shadow="leftUp"]')
        const rightShadow = document.querySelector('[data-shadow="rightUp"]')
        const downShadow =  document.querySelector('[data-shadow="downShad"]')
           


if (isOpen) {
    if (lefShadow) lefShadow.classList.add(`${styles.burgerHeader}`);
    if (rightShadow) rightShadow.classList.add(`${styles.burgerHeader}`);
    if (downShadow) downShadow.classList.add(`${styles.burgerHeader}`);
    document.body.classList.add(`${styles.noScroll}`);
    } else {
          document.body.classList.remove(`${styles.noScroll}`);
          if (lefShadow) lefShadow.classList.remove(`${styles.burgerHeader}`);
          if (rightShadow) rightShadow.classList.remove(`${styles.burgerHeader}`);
          if (downShadow) downShadow.classList.remove(`${styles.burgerHeader}`);
        }
        
        return () => {
          document.body.classList.remove(styles.noScroll);
        };  
      }, [isOpen]);

  return (
    


    <div className={`${styles.burgerModal} ${isOpen ? styles.active : ""}`} >
        {/* <LeftUpShadow/>
        <RightUpShadow/>
        <DownShadow/> */}
    <ul className={`${isOpen ? styles.active : ""}`}>
        {userName}
        <li onClick={() =>  {navigate("/"); onClose()}   }>
        {t("nav.movies")}
        </li>
        <li onClick={() => {navigate("/series"); onClose()}}>
        {t("nav.series")}
        </li>
        <li onClick={() => {navigate("/watched"); onClose()}}>
        {t("nav.watchedMovies")}
        </li>
        <li onClick={() => {navigate("/watched/series"); onClose()}}>
        {t("nav.watchedSeries")}
        </li>
        <li onClick={() => {
            onClose();
            navigate("/welcome");
            }}>
          {t("landing.about")}
        </li>
        {isGuest ? (
          <li
          className={`${styles.mobileAccountAction} ${styles.guestAccountAction}`}
            onClick={() => {
              onClose();
              navigate("/save");
            }}
          >
            {t("auth.saveAccount")}
          </li>
        ) : (
          <li
            className={styles.mobileAccountAction}
            onClick={() => {
              onClose();
              dispatch(signOut());
            }}
          >
            {t("header.logout")}
          </li>
        )}
    </ul>
</div>

  )
}

export default BurgerModal