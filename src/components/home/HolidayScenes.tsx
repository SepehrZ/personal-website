'use client';
import { memo, useEffect } from 'react';
import { startHolidays } from '@/lib/holidays';

/* The places where src/lib/holidays draws. The styles show only the ones for the current season.
   React renders this once and never again, so it does not touch what the drawings change. */
export const HolidayScenes = memo(function HolidayScenes() {
  useEffect(() => { startHolidays(); }, []);
  return (
    <>
      <div className="nywrap" aria-hidden="true"><canvas className="fw" id="fw" /></div>
      <div className="ring" />
      <div className="lnwrap" aria-hidden="true"><canvas className="lncan" id="lncan" /></div>
      <button type="button" className="goat" id="goat" aria-label="Goat on a snowy mountain. Press to hear it"><b className="bub lnb" id="goatSay" role="status" /></button>
      <div className="pwrap" aria-hidden="true"><canvas className="pcan" id="pcan" /></div>
      <button type="button" className="lep" id="lep" aria-label="Leprechaun. Press to hear him"><b className="bub lepb" id="lepSay" role="status" /></button>
      <button type="button" className="pot" id="pot" aria-label="Pot of gold. Press to try taking a coin" />
      <div className="nwrap" aria-hidden="true"><canvas className="ncan" id="ncan" /></div>
      <button type="button" className="cat" id="cat" aria-label="Persian cat at a haft-sin table. Press to hear him"><b className="bub catb" id="catSay" role="status" /></button>
      <button type="button" className="bowl" id="bowl" aria-label="Goldfish bowl. Press to see the fish jump" />
      <button type="button" className="haji" id="haji" hidden aria-label="Haji Firuz dancing and playing a frame drum. Press to hear him"><b className="bub hajib" id="hajiSay" role="status" /></button>
      <div className="vwrap" aria-hidden="true"><canvas className="vcan" id="vcan" /></div>
      <button type="button" className="nest" id="nest" aria-label="A heart made of pebbles. Press to hear about it" />
      <button type="button" className="peng" id="pengA" aria-label="Penguin with a pink bow. Press to hear her"><b className="bub pengb" id="pengASay" role="status" /></button>
      <button type="button" className="peng" id="pengB" aria-label="Penguin with a red scarf. Press to hear him"><b className="bub pengb" id="pengBSay" role="status" /></button>
      <div className="ewrap" aria-hidden="true"><canvas className="ecan" id="ecan" /></div>
      <button type="button" className="bunny" id="bunny" aria-label="Easter bunny. Press to hear him"><b className="bub bunnyb" id="bunnySay" role="status" /></button>
      <button type="button" className="basket" id="basket" aria-label="Easter basket. Press to hear how many eggs are left" />
      <button type="button" className="hidegg" id="eggA" aria-label="An egg behind the grass" />
      <button type="button" className="hidegg" id="eggB" aria-label="An egg between the tulips" />
      <button type="button" className="hidegg" id="eggC" aria-label="An egg in a rabbit hole" />
      <button type="button" className="hidegg" id="eggD" aria-label="An egg behind a mushroom" />
      <i className="cross cl" /><i className="cross cr" />
      <button type="button" className="nycount" id="nycount" aria-pressed="false"><span className="nyck">New Year in</span><span id="nyc" className="nyseg" /></button>
      <div className="nyhappy" id="nyhappy"><p className="nyhrow"><span className="nyh">Happy New Year</span> <b className="nyy" id="nyy" /></p><p className="nyword" id="nyword" /></div>
    </>
  );
});
