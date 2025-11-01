import { backendURL } from "../AxiosClient";
import io from 'socket.io-client';

export const AUTH_ACCOUNT_LOCKED = -2;
export const AUTH_UNAUTHORISED = -1;
export const AUTH_FAILURE = 0;
export const AUTH_SUCCESS = 1;
export const AUTH_SESSION_OPEN = 2;
export const AUTH_USER_TRANSFERRED = 3;
export const AUTH_USER_DELETED = 4;
export const AUTH_USER_ACCESS_DENIED = 5;
export const AUTH_USER_NO_ROLES = 10;
export const isDevelopment = false; // This variable is true in development mode
export const omronsdkApiKey='7C431FD1-7282-41D9-A062-100E16E5FD28';
export const partnerId = '57GI9BFj6Lb65WQ3qJXrd1hailer784o';
export const teamId = 'iblqCP8Jddu06ItUTFUjd1hailavif0k';
export const bundleId = 'com.lwc.reach';
export const isForMobile =false;
export const imageServerUrl = backendURL + 'projectsimages/';
export const socketURI ='https://reachaimedtech.com/reach_sravanibe/';
// export const socketURI ='https://demosocket.reachaimedtech.com/';







