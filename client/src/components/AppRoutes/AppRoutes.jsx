import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";
// import { lazy, Suspense } from "react";

import { MoviesFilterProvider } from "../Filter/MoviesFilterContext";
import { WatchedFilterProvider } from "../Filter/WatchedFilterContext";
import { ModalProvider } from "../Modal/ModalContext";

import LeftUpShadow from "../Gradients/LeftUpShadow";
import RightUpShadow from "../Gradients/RightUpShadow";
import DownShadow from "../Gradients/DownShadow";
import Landing from "../Landing/Landing";
import LoginForm from "../Auth/LoginForm/LoginForm";
import Disclaimer from "../Disclaimer/Disclaimer";
import Header from "../Header/Header";
import Modal from "../Modal/Modal";
import Spinner from "../Spinner/Spinner";
import MoviesSection from "../MovieSection/MoviesSection";
import WatchedSection from "../WatchedSection/WathcedSection";

import styles from "./AppRoutes.module.css";

// const MoviesSection = lazy(() => import("../MovieSection/MoviesSection"));
// const WatchedSection = lazy(() => import("../WatchedSection/WathcedSection"));

const UserNotAuthRouter = () => (
      <>
        {/* <Disclaimer/> */}
        {/* <LeftUpShadow />
        <RightUpShadow />
        <DownShadow /> */}
          <Routes>
            <Route path="/" element={<Landing />} />

            <Route
              path="/auth"
              element={
              <>
                <Disclaimer />
                <div className="appContainer">
                  <LoginForm/>
                </div>
              </>  
              }
            />
          
            <Route
              path="*"
              element={
               <Navigate to="/" replace/>
              }
            />
          </Routes>
      </>
    )

  const UserAuthRouter = (props) =>(
        <MoviesFilterProvider>
          <WatchedFilterProvider>
            <ModalProvider
              {...props}
            >
              {/* <LeftUpShadow />
              <RightUpShadow />
              <DownShadow /> */}
              <main>
                <Header />
                <Modal />
                <div className="content">
                {/* <Suspense fallback={<div>Загрузка...</div>}> */}
                  <Routes>
                    <Route
                      path="/"
                      element={
                        <MoviesSection
                          movies={props.movies}
                          addMovie={props.addMovieOrSeries}
                          setMoviesForAdd={props.setMovies}
                          setSeriesForAdd={props.setSeries}
                        />
                      }
                    />
                    <Route
                      path="/series"
                      element={
                        <MoviesSection
                          movies={props.series}
                          addMovie={props.addMovieOrSeries}
                          setMoviesForAdd={props.setMovies}
                          setSeriesForAdd={props.setSeries}
                        />
                      }
                    />
                    <Route
                      path="/watched"
                      element={<WatchedSection
                         movies={props.watchedMovies}
                         setMovies={props.setWatchedMovies}
                         />}
                    />
                    <Route
                      path="/watched/series"
                      element={<WatchedSection
                         movies={props.watchedSeries}
                         setSeries={props.setWatchedSeries}
                         />}
                    />
                    <Route
                      path="*"
                      element={
                        <Navigate to="/"/>
                      }
                    />
                  </Routes>
                {/* </Suspense> */}
                </div>
              </main>
            </ModalProvider>
          </WatchedFilterProvider>
        </MoviesFilterProvider>
    )
    
const AppRoutes = (props) => {
    const status = useSelector((state) => state.auth.status);
    const isAuth = useSelector((state) => state.auth.isAuth)
    const isGuest = useSelector((state) => state.auth.user?.isGuest);
    const { pathname } = useLocation();

    return (
      <div className={styles.appWrapper}>
        <LeftUpShadow />
        <RightUpShadow />
        <DownShadow />

        { status === 'loading'
          ? ( <Spinner/> 
          ) : pathname === "/welcome" ? (
            <Landing />
          ): isAuth && isGuest && pathname === "/save" ? (
            <LoginForm mode="upgrade" />
          ) : isAuth 
          ? ( <UserAuthRouter{...props}/> 
           ) : ( <UserNotAuthRouter/> )}
      </div>
    ) 
};
export default AppRoutes;