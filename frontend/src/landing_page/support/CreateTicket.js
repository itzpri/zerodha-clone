import React from 'react';
function CreateTicket(){
    return(
       <div className='container'>
        <div className='row p-5 mt-5 mb-5'>
            <h1 className='fs-2'>
                To create a ticket, select a relevant topic
            </h1>
        
            <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-plus-circle" aria-hidden="true"></i>Account Opening</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Resident individual</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>Minor</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Non Resident Indian (NRI)</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Company, Partnership, HUF and LLP</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Glossary</a><br/>
            </div>



             <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-user" aria-hidden="true"></i>Your Zerodha Account</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Your Profile</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>Account modification</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Client Master Report (CMR) and Depository Participant (DP)</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Nomination</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Transfer and conversion of securities</a><br/>
            </div>



             <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-bar-chart" aria-hidden="true"></i>Your Zerodha Account</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Margin/leverage, Product and Order types</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>Kite Web and Mobile</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Trading FAQs</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Corporate Actions</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Sentinel</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Kite API</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Pi and other platform</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Stockreports+</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>GTT</a><br/>
            </div>



             <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-archive" aria-hidden="true"></i>Funds</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Adding Funds</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>Fund Withdrawal</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>eMandates</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Adding Bank Accounts</a><br/>
            </div>



             <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-circle-o-notch" aria-hidden="true"></i>Console</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Portfolio</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>Corporate actions</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Funds statement</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Reports</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Profile</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Segments</a><br/>
            </div>




             <div className='col-4 p-5 mt-2 mb-2'>
               <h4 className=''><i class="fa fa-circle-o" aria-hidden="true"></i>Coin</h4>
               <a href='' style={{textDecoration:"none", lineHeight:"2"}}>Mutual funds</a><br/>
                <a href='' style={{textDecoration:"none",lineHeight:"2"}}>National Pension Scheme (NPS)</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Fixed Deposit (FD)</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Features on Coin</a><br/>
                <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>Payments and Orders</a><br/>
                 <a href='' style={{textDecoration:"none" ,lineHeight:"2"}}>General</a><br/>
            </div>
         </div>
       </div>
    );
}

export default CreateTicket;