import test from 'node:test';import assert from 'node:assert/strict';
import {clock,occurred,sale} from '../source/lib/notice-format.mjs';
test('notification time is the event second in Brasilia regardless of delivery or device time zone',()=>{
 const soldAt=Date.parse('2026-12-13T15:14:37Z'),delivered=soldAt+300000;
 assert.equal(occurred({kind:'market-sale',soldAt,occurredAt:delivered,at:delivered}),soldAt);
 assert.equal(clock(soldAt),'12:14:37');
 assert.equal(occurred({kind:'item',occurredAt:soldAt,at:delivered}),soldAt);
 assert.equal(occurred({kind:'item',at:soldAt}),soldAt);
 assert.equal(occurred({kind:'item',at:NaN}),null);assert.equal(clock(null),'');
 assert.equal(sale({kind:'market-sale',amount:900,currency:'gems',amountBasis:'net'}),'Recebido: 900 gemas');
});
