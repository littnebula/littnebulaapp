'use client';

import Link from "next/link";
import { Card } from "react-bootstrap";
import DynamicIcon from "./DynamicIconDisplay";
import { User } from "@prisma/client";


const UserProfileLink = ({
  userData,
  fontsize = 20,
  icosize = 27
  }: {
  userData: User,
  fontsize?: number,
  icosize?: number
  }) => {
  const { displayColorHue: h = 0, displayColorSat: s = 0, displayColorLit: l = 0 } = userData ?? {};
  const userColor = `hsla(${h} ${s}% ${l *0.7}% /${40}%)`;
  return (
    <Link href={`/user/${userData.id}`} className="text-decoration-none">
        <Card
        className='px-2 py-1'
        style={{backgroundColor: userColor, borderColor: userColor, width: 'fit-content'}}>
        <span className='text-white' style={{fontSize:`${fontsize}px`}} >
            <DynamicIcon
            name={userData.displayIcon || 'user'}
            size={icosize}/>
            {userData.email}
        </span>
        </Card>
    </Link>
  )
}

export default UserProfileLink



